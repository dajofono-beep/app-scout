// Arma el respaldo completo: un ZIP con un Excel (miembros, familias, conceptos,
// cargos, pagos y saldos) y los comprobantes de pago. Solo lee datos.
// La primera hoja, Miembros, se puede volver a importar en la sección Miembros:
// por eso incluye el DNI (que es la contraseña inicial de cada familia).
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { hoyArgentina } from "@/lib/avisos/hoy";
import { leerTodo } from "@/lib/supabase/leer-todo";
import { estadoDe, textoTema } from "@/lib/sugerencias";

const DINERO = "#,##0.00";

const fecha = (iso) => (iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`) : null);
const siNo = (v) => (v ? "Sí" : "No");
const limpiar = (texto) => texto.replace(/[\\/:*?"<>|]/g, "").trim();
const redondear = (n) => Math.round(n * 100) / 100;

async function leer(db, tabla, orden = "id") {
  const { data, error } = await leerTodo(() => db.from(tabla).select("*").order(orden));
  if (error) throw new Error(`No se pudo leer ${tabla}: ${error.message}`);
  return data;
}

// Sin la migración 046 la tabla no existe y la hoja sale vacía. Cualquier otro
// error corta, para no perder datos sin avisar.
async function leerSugerencias(db) {
  const { data, error } = await leerTodo(() => db.from("sugerencias").select("*").order("id"));
  if (!error) return data;
  if (error.code === "PGRST205" || error.code === "42P01") return [];
  throw new Error(`No se pudo leer sugerencias: ${error.message}`);
}

// columnas: [titulo, ancho, formato]
function agregarHoja(libro, nombre, columnas, filas) {
  const hoja = libro.addWorksheet(nombre, { views: [{ state: "frozen", ySplit: 1 }] });
  hoja.columns = columnas.map(([header, width, numFmt]) => ({
    header,
    width,
    style: numFmt ? { numFmt } : {},
  }));
  const titulos = hoja.getRow(1);
  titulos.font = { bold: true, color: { argb: "FFFFFFFF" } };
  titulos.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4472C4" } };
  for (const fila of filas) hoja.addRow(fila);
  hoja.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columnas.length } };
  return hoja;
}

// Descarga cada comprobante una sola vez, de a pocos, y lo nombra de forma que
// se pueda encontrar sin abrir el Excel.
async function agregarComprobantes(db, zip, pagos, nombreDe) {
  const archivos = new Map(); // ruta en el almacenamiento -> nombre en el ZIP
  for (const p of pagos) {
    if (!p.comprobante_url || archivos.has(p.comprobante_url)) continue;
    const extension = p.comprobante_url.split(".").pop();
    const nombre = limpiar(
      `${p.fecha_pago} - ${nombreDe(p.miembro_id)} - ${Number(p.importe)} - ${p.id.slice(0, 8)}`
    );
    archivos.set(p.comprobante_url, `comprobantes/${nombre}.${extension}`);
  }

  const faltantes = new Set();
  const pendientes = [...archivos];
  for (let i = 0; i < pendientes.length; i += 5) {
    await Promise.all(
      pendientes.slice(i, i + 5).map(async ([ruta, nombre]) => {
        const { data, error } = await db.storage.from("comprobantes").download(ruta);
        if (error) faltantes.add(ruta);
        else zip.file(nombre, Buffer.from(await data.arrayBuffer()));
      })
    );
  }
  return { archivos, faltantes };
}

// db: cliente con service role. Quien llama ya tiene que haber verificado que
// es un administrador.
export async function armarExportacion(db) {
  const [ramas, familias, miembros, perfiles, productos, cargos, pagos, saldos, sugerencias] = await Promise.all([
    leer(db, "ramas"),
    leer(db, "familias"),
    leer(db, "miembros"),
    leer(db, "perfiles", "miembro_id"),
    leer(db, "productos"),
    leer(db, "cargos"),
    leer(db, "estado_pagos"),
    leer(db, "saldos_miembros", "miembro_id"),
    leerSugerencias(db),
  ]);

  const ramaPorId = new Map(ramas.map((r) => [r.id, r.nombre]));
  const familiaPorId = new Map(familias.map((f) => [f.id, f.nombre]));
  const miembroPorId = new Map(miembros.map((m) => [m.id, m]));
  const perfilPorId = new Map(perfiles.map((p) => [p.miembro_id, p]));
  const saldoPorId = new Map(saldos.map((s) => [s.miembro_id, s]));

  const nombreDe = (id) => {
    const m = miembroPorId.get(id);
    return m ? `${m.apellido}, ${m.nombre}` : "";
  };
  const ramaDe = (id) => ramaPorId.get(miembroPorId.get(id)?.rama_id) ?? "";
  const porNombre = (a, b) => nombreDe(a).localeCompare(nombreDe(b), "es");
  const porMiembroYFecha = (campo) => (a, b) =>
    porNombre(a.miembro_id, b.miembro_id) || a[campo].localeCompare(b[campo]);

  const zip = new JSZip();
  const { archivos, faltantes } = await agregarComprobantes(db, zip, pagos, nombreDe);

  const libro = new ExcelJS.Workbook();
  const miembrosOrdenados = [...miembros].sort((a, b) => porNombre(a.id, b.id));

  // Los primeros cuatro títulos son los que lee la importación de miembros
  // (importarMiembros): no cambiarlos. "Función" lleva el nombre de la rama.
  agregarHoja(
    libro,
    "Miembros",
    [["Dni", 12, "@"], ["Nombre", 34], ["Función", 16], ["Fecha de Nacimiento", 20, "dd/mm/yyyy"], ["Activo", 8], ["Familia", 24], ["Orden de hermano", 18], ["Teléfono", 18], ["Red social 1", 22], ["Red social 2", 22], ["Red social 3", 22]],
    miembrosOrdenados.map((m) => {
      const perfil = perfilPorId.get(m.id);
      return [m.dni, nombreDe(m.id), ramaDe(m.id), fecha(m.fecha_nacimiento), siNo(m.activo), familiaPorId.get(m.familia_id) ?? "", m.orden_familia, perfil?.telefono, perfil?.red_social_1, perfil?.red_social_2, perfil?.red_social_3];
    })
  );

  const resumen = libro.addWorksheet("Resumen");

  agregarHoja(
    libro,
    "Familias",
    [["Familia", 26], ["Cantidad", 10], ["Integrantes (por orden)", 80]],
    [...familias]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .map((f) => {
        const integrantes = miembros
          .filter((m) => m.familia_id === f.id)
          .sort((a, b) => (a.orden_familia ?? 99) - (b.orden_familia ?? 99));
        return [f.nombre, integrantes.length, integrantes.map((m) => nombreDe(m.id)).join(" · ")];
      })
  );

  agregarHoja(
    libro,
    "Conceptos",
    [["Concepto", 30], ["Descripción", 40], ["Importe", 14, DINERO], ["Activo", 8], ["Cuotable", 10], ["Cuotas", 8], ["Descuento hermanos", 20], ["Vencimiento", 14, "dd/mm/yyyy"], ["Con alerta", 12]],
    [...productos]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .map((p) => [p.nombre, p.descripcion, Number(p.importe), siNo(p.activo), siNo(p.es_cuotable), p.cantidad_cuotas, siNo(p.aplica_descuento_hermanos), fecha(p.fecha_vencimiento), siNo(p.alerta_vencimiento)])
  );

  agregarHoja(
    libro,
    "Cargos",
    [["Miembro", 30], ["Rama", 16], ["Concepto", 36], ["Importe", 14, DINERO], ["Fecha", 12, "dd/mm/yyyy"], ["Vencimiento", 14, "dd/mm/yyyy"], ["Estado", 12], ["% aplicado", 12]],
    [...cargos]
      .sort(porMiembroYFecha("fecha"))
      .map((c) => [nombreDe(c.miembro_id), ramaDe(c.miembro_id), c.concepto, Number(c.importe), fecha(c.fecha), fecha(c.fecha_vencimiento), c.estado, c.porcentaje_aplicado == null ? null : Number(c.porcentaje_aplicado)])
  );

  agregarHoja(
    libro,
    "Pagos",
    [["Miembro", 30], ["Rama", 16], ["Importe", 14, DINERO], ["Fecha", 12, "dd/mm/yyyy"], ["Medio", 18], ["Origen", 14], ["Estado", 12], ["Nota", 30], ["N° Mercado Pago", 18], ["Comprobante", 60]],
    [...pagos]
      .sort(porMiembroYFecha("fecha_pago"))
      .map((p) => [nombreDe(p.miembro_id), ramaDe(p.miembro_id), Number(p.importe), fecha(p.fecha_pago), p.medio_pago, p.origen, p.estado_efectivo, p.nota_admin, p.mp_payment_id, faltantes.has(p.comprobante_url) ? "NO SE PUDO DESCARGAR" : archivos.get(p.comprobante_url) ?? ""])
  );

  agregarHoja(
    libro,
    "Saldos",
    [["Miembro", 30], ["Rama", 16], ["Activo", 8], ["Cargos", 16, DINERO], ["Pagado acreditado", 18, DINERO], ["Pendiente de acreditar", 22, DINERO], ["Saldo (negativo = a favor)", 26, DINERO]],
    miembrosOrdenados.map((m) => {
      const s = saldoPorId.get(m.id);
      return [nombreDe(m.id), ramaDe(m.id), siNo(m.activo), Number(s?.total_cargos ?? 0), Number(s?.total_pagos_acreditados ?? 0), Number(s?.total_pagos_pendientes ?? 0), Number(s?.saldo ?? 0)];
    })
  );

  agregarHoja(
    libro,
    "Sugerencias",
    [["Miembro", 30], ["Rama", 16], ["Fecha", 12, "dd/mm/yyyy"], ["Tema", 16], ["Sugerencia", 70], ["Estado", 12], ["Respuesta", 60]],
    [...sugerencias]
      .sort(porMiembroYFecha("created_at"))
      .map((s) => [nombreDe(s.miembro_id), ramaDe(s.miembro_id), fecha(s.created_at), textoTema(s.tema), s.texto, estadoDe(s), s.respuesta])
  );

  const sumar = (lista, valor) => redondear(lista.reduce((acc, x) => acc + Number(valor(x)), 0));
  const cargosActivos = cargos.filter((c) => c.estado === "activo");
  const hoy = hoyArgentina();
  resumen.columns = [{ width: 34 }, { width: 22 }];
  for (const [dato, valor, formato] of [
    ["Respaldo generado el", fecha(hoy), "dd/mm/yyyy"],
    ["Miembros", miembros.length],
    ["Familias", familias.length],
    ["Conceptos", productos.length],
    ["Cargos activos", cargosActivos.length],
    ["Cargos cancelados", cargos.length - cargosActivos.length],
    ["Pagos (incluye cancelados)", pagos.length],
    ["Total de cargos activos", sumar(cargosActivos, (c) => c.importe), DINERO],
    ["Total pagado acreditado", sumar(saldos, (s) => s.total_pagos_acreditados), DINERO],
    ["Total pendiente de acreditar", sumar(saldos, (s) => s.total_pagos_pendientes), DINERO],
    ["Deudas (saldos positivos)", sumar(saldos.filter((s) => Number(s.saldo) > 0), (s) => s.saldo), DINERO],
    ["Saldos a favor", -sumar(saldos.filter((s) => Number(s.saldo) < 0), (s) => s.saldo), DINERO],
    ["Comprobantes incluidos", archivos.size - faltantes.size],
    ["Comprobantes que faltan", faltantes.size],
  ]) {
    const fila = resumen.addRow([dato, valor]);
    fila.getCell(1).font = { bold: true };
    if (formato) fila.getCell(2).numFmt = formato;
  }

  zip.file(`Azimut - datos ${hoy}.xlsx`, await libro.xlsx.writeBuffer());
  if (faltantes.size) {
    zip.file(
      "ATENCION - faltan comprobantes.txt",
      `No se pudieron descargar ${faltantes.size} comprobante(s). Están marcados en la hoja Pagos. Volvé a generar el respaldo.\n`
    );
  }

  return {
    buffer: await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }),
    nombre: `Azimut - respaldo ${hoy}.zip`,
    faltantes: faltantes.size,
  };
}
