"use server";

import ExcelJS from "exceljs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

async function crearAcceso(admin, miembroId, dni) {
  const { data, error } = await admin.auth.admin.createUser({
    email: `m${miembroId}@grupo.local`,
    password: dni,
    email_confirm: true,
  });
  if (error) throw new Error("No se pudo crear el usuario de acceso: " + error.message);

  const { error: updateError } = await admin
    .from("miembros")
    .update({ auth_user_id: data.user.id })
    .eq("id", miembroId);
  if (updateError) throw new Error(updateError.message);
}

// Si el DNI está en el archivo de un año cerrado, vuelve con su mismo usuario
// (conserva la contraseña), perfil, progreso de la Bitácora y notificaciones.
async function recuperarDelArchivo(admin, datos) {
  const { data, error } = await admin.rpc("recuperar_miembro", {
    p_dni: datos.dni,
    p_nombre: datos.nombre,
    p_apellido: datos.apellido,
    p_rama: datos.rama_id,
    p_nacimiento: datos.fecha_nacimiento ?? null,
    p_familia: datos.familia_id ?? null,
    p_orden: datos.orden_familia ?? null,
  });
  // PGRST202: la base todavía no tiene el cierre de año instalado.
  if (error?.code === "PGRST202") return null;
  if (error) throw new Error("No se pudieron recuperar los datos archivados: " + error.message);
  if (!data) return null;

  if (!data.auth_user_id) await crearAcceso(admin, data.id, datos.dni);
  return { id: data.id, recuperado: true };
}

// Crea la fila en `miembros` y su usuario de acceso (email interno +
// DNI como contraseña inicial). Usada tanto por el alta manual como por
// la importación desde Excel.
async function crearMiembroConAcceso(admin, datos) {
  const recuperado = await recuperarDelArchivo(admin, datos);
  if (recuperado) return recuperado;

  const { data: miembro, error: insertError } = await admin
    .from("miembros")
    .insert(datos)
    .select()
    .single();
  if (insertError) throw new Error(insertError.message);

  try {
    await crearAcceso(admin, miembro.id, datos.dni);
  } catch (err) {
    await admin.from("miembros").delete().eq("id", miembro.id);
    throw err;
  }

  return miembro;
}

// La rama "Adultos" no participa del esquema de hermanos/orden; se
// vuelve a chequear acá (además del formulario) por si llega un envío
// manual que se salte el disabled del cliente.
async function esRamaAdultos(client, rama_id) {
  const { data } = await client
    .from("ramas")
    .select("nombre")
    .eq("id", rama_id)
    .maybeSingle();
  return data?.nombre === "Adultos";
}

export async function crearMiembro(formData) {
  await requireAdmin();

  const nombre = formData.get("nombre")?.toString().trim();
  const apellido = formData.get("apellido")?.toString().trim();
  const dni = formData.get("dni")?.toString().trim();
  const rama_id = formData.get("rama_id")?.toString();
  let familia_id = formData.get("familia_id")?.toString() || null;
  const ordenRaw = formData.get("orden_familia")?.toString();
  let orden_familia = ordenRaw ? Number(ordenRaw) : null;
  const fecha_nacimiento = formData.get("fecha_nacimiento")?.toString() || null;

  if (!nombre || !apellido || !dni || !rama_id) {
    throw new Error("Todos los campos son obligatorios");
  }
  if (dni.length < 6) {
    throw new Error(
      "El DNI debe tener al menos 6 caracteres (se usa como contraseña inicial)"
    );
  }

  const admin = createAdminClient();

  if (await esRamaAdultos(admin, rama_id)) {
    familia_id = null;
    orden_familia = null;
  }

  await crearMiembroConAcceso(admin, {
    nombre,
    apellido,
    dni,
    rama_id,
    familia_id,
    orden_familia,
    fecha_nacimiento,
  });

  revalidatePath("/admin/miembros");
  redirect("/admin/miembros");
}

// Devuelve { ok, error, activo } en vez de tirar una excepción: Next.js
// esconde el mensaje real de un `throw` lanzado desde un Server Action en
// producción, y el formulario necesita mostrar el motivo (o confirmar el
// guardado, incluido el estado Activo/Inactivo que quedó).
export async function actualizarMiembro(formData) {
  const id = formData.get("id");
  const activo = formData.get("activo") === "on";

  try {
    const { supabase } = await requireAdmin();

    const nombre = formData.get("nombre")?.toString().trim();
    const apellido = formData.get("apellido")?.toString().trim();
    const rama_id = formData.get("rama_id")?.toString();
    let familia_id = formData.get("familia_id")?.toString() || null;
    const ordenRaw = formData.get("orden_familia")?.toString();
    let orden_familia = ordenRaw ? Number(ordenRaw) : null;
    const fecha_nacimiento = formData.get("fecha_nacimiento")?.toString() || null;

    if (!nombre || !apellido || !rama_id) {
      throw new Error("Nombre, apellido y rama son obligatorios");
    }

    if (await esRamaAdultos(supabase, rama_id)) {
      familia_id = null;
      orden_familia = null;
    }

    const { error } = await supabase
      .from("miembros")
      .update({
        nombre,
        apellido,
        rama_id,
        activo,
        familia_id,
        orden_familia,
        fecha_nacimiento,
      })
      .eq("id", id);
    if (error) throw new Error(error.message);
  } catch (err) {
    return { ok: false, error: err.message };
  }

  revalidatePath("/admin/miembros");
  revalidatePath(`/admin/miembros/${id}`);
  return { ok: true, activo };
}

// Vuelve a poner el DNI como contraseña de acceso del miembro, igual que
// al darlo de alta, por si olvidó la que puso él mismo.
export async function restaurarContrasena(formData) {
  await requireAdmin();

  const id = formData.get("id")?.toString();
  if (!id) throw new Error("Falta el id del participante");

  const admin = createAdminClient();

  const { data: miembro, error: miembroError } = await admin
    .from("miembros")
    .select("dni, auth_user_id")
    .eq("id", id)
    .maybeSingle();
  if (miembroError) throw new Error(miembroError.message);
  if (!miembro?.auth_user_id) {
    throw new Error("Este participante no tiene un usuario de acceso.");
  }

  const { error } = await admin.auth.admin.updateUserById(miembro.auth_user_id, {
    password: miembro.dni,
  });
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/miembros/${id}`);
}

function celda(valor) {
  if (valor == null) return null;
  if (typeof valor === "object" && "text" in valor) return valor.text; // rich text
  if (typeof valor === "object" && "result" in valor) return valor.result; // formula
  return valor;
}

function parseNombreApellido(valor) {
  const str = (valor ?? "").toString().trim();
  const idx = str.indexOf(",");
  if (idx === -1) return null;
  const apellido = str.slice(0, idx).trim();
  const nombre = str.slice(idx + 1).trim();
  if (!apellido || !nombre) return null;
  return { apellido, nombre };
}

function parseFechaNacimiento(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);

  const str = valor.toString().trim();
  const match = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
}

// Deriva la rama a partir del texto de "Función": los roles de dirigentes
// mencionan la rama en el texto (ej. "Ayudante de Manada"), los miembros
// juveniles traen directamente el nombre de la rama (ej. "Rover"). Todo lo
// que no menciona ninguna rama (roles a nivel grupo/distrito) va a "Adultos".
function mapearRamaId(funcion, ramasPorNombre) {
  const texto = (funcion ?? "").toString().toLowerCase();
  let nombreRama;
  if (
    texto.includes("lobat") ||
    texto.includes("lobezna") ||
    texto.includes("manada")
  ) {
    nombreRama = "manada";
  } else if (texto.includes("caminante")) {
    nombreRama = "caminantes";
  } else if (texto.includes("rover")) {
    nombreRama = "rovers";
  } else if (texto.includes("scout")) {
    nombreRama = "unidad scout";
  } else {
    nombreRama = "adultos";
  }
  return ramasPorNombre.get(nombreRama) ?? null;
}

export async function importarMiembros(formData) {
  await requireAdmin();

  const archivo = formData.get("archivo");
  if (!archivo || typeof archivo === "string" || archivo.size === 0) {
    throw new Error("Elegí un archivo .xlsx");
  }

  const buffer = Buffer.from(await archivo.arrayBuffer());
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  // El Excel del respaldo completo trae varias hojas; la de miembros se llama así.
  const hoja = workbook.getWorksheet("Miembros") ?? workbook.worksheets[0];
  if (!hoja) throw new Error("El archivo no tiene hojas");

  const encabezados = {};
  hoja.getRow(1).eachCell((cell, colNumber) => {
    const texto = celda(cell.value)?.toString().trim();
    if (texto) encabezados[texto] = colNumber;
  });

  const columnaDni = encabezados["Dni"] ?? encabezados["DNI"];
  const columnaNombre = encabezados["Nombre"];
  const columnaFuncion = encabezados["Función"];
  const columnaFecha = encabezados["Fecha de Nacimiento"];
  // Opcionales: con ellas se arman los grupos de hermanos.
  const columnaFamilia = encabezados["Familia"];
  const columnaOrden = encabezados["Orden de hermano"];

  if (!columnaDni || !columnaNombre || !columnaFuncion) {
    throw new Error(
      'El archivo debe tener columnas "Dni", "Nombre" y "Función".'
    );
  }

  const admin = createAdminClient();

  const { data: ramas } = await admin.from("ramas").select("id, nombre");
  const ramasPorNombre = new Map(
    (ramas ?? []).map((r) => [r.nombre.toLowerCase(), r.id])
  );
  const ramaAdultosId = ramasPorNombre.get("adultos");

  const { data: familias, error: familiasError } = await admin
    .from("familias")
    .select("id, nombre");
  if (familiasError) throw new Error(familiasError.message);
  const familiasPorNombre = new Map(
    (familias ?? []).map((f) => [f.nombre.trim().toLowerCase(), f.id])
  );

  const { data: existentes } = await admin.from("miembros").select("dni");
  const dnisExistentes = new Set((existentes ?? []).map((m) => m.dni));
  const dnisEnEsteArchivo = new Set();

  let creados = 0;
  let duplicados = 0;
  let familiasCreadas = 0;
  let recuperados = 0;
  const errores = [];

  for (let numeroFila = 2; numeroFila <= hoja.rowCount; numeroFila++) {
    const fila = hoja.getRow(numeroFila);

    const dni = celda(fila.getCell(columnaDni).value)?.toString().trim();
    const nombreRaw = celda(fila.getCell(columnaNombre).value)?.toString().trim();

    if (!dni && !nombreRaw) continue; // fila vacía

    if (!dni) {
      errores.push({ fila: numeroFila, motivo: "Falta el DNI" });
      continue;
    }

    if (dnisExistentes.has(dni) || dnisEnEsteArchivo.has(dni)) {
      duplicados++;
      continue;
    }

    if (dni.length < 6) {
      errores.push({
        fila: numeroFila,
        motivo: "El DNI debe tener al menos 6 caracteres",
      });
      continue;
    }

    const nombreParseado = parseNombreApellido(nombreRaw);
    if (!nombreParseado) {
      errores.push({
        fila: numeroFila,
        motivo: 'Nombre inválido (se espera el formato "Apellido, Nombre")',
      });
      continue;
    }

    const funcion = celda(fila.getCell(columnaFuncion).value);
    const rama_id = mapearRamaId(funcion, ramasPorNombre);
    if (!rama_id) {
      errores.push({
        fila: numeroFila,
        motivo: `No existe en la plataforma la rama correspondiente a "${funcion}"`,
      });
      continue;
    }

    const fecha_nacimiento = columnaFecha
      ? parseFechaNacimiento(celda(fila.getCell(columnaFecha).value))
      : null;

    // La rama "Adultos" no participa del esquema de hermanos.
    const participa = rama_id !== ramaAdultosId;
    const familia =
      participa && columnaFamilia
        ? celda(fila.getCell(columnaFamilia).value)?.toString().trim()
        : "";
    const ordenRaw =
      familia && columnaOrden
        ? celda(fila.getCell(columnaOrden).value)?.toString().trim()
        : "";
    const orden_familia = ordenRaw ? Number(ordenRaw) : null;
    if (ordenRaw && !(Number.isInteger(orden_familia) && orden_familia >= 1)) {
      errores.push({
        fila: numeroFila,
        motivo: "Orden de hermano inválido (se espera un número: 1, 2, 3...)",
      });
      continue;
    }

    let familiaNuevaId = null;
    try {
      const clave = familia?.toLowerCase();
      let familia_id = clave ? familiasPorNombre.get(clave) : null;
      if (clave && !familia_id) {
        const { data, error } = await admin
          .from("familias")
          .insert({ nombre: familia })
          .select("id")
          .single();
        if (error) throw new Error("No se pudo crear la familia: " + error.message);
        familia_id = familiaNuevaId = data.id;
      }

      const alta = await crearMiembroConAcceso(admin, {
        nombre: nombreParseado.nombre,
        apellido: nombreParseado.apellido,
        dni,
        rama_id,
        fecha_nacimiento,
        familia_id,
        orden_familia,
      });
      dnisEnEsteArchivo.add(dni);
      creados++;
      if (alta.recuperado) recuperados++;
      if (familiaNuevaId) {
        familiasPorNombre.set(clave, familiaNuevaId);
        familiasCreadas++;
      }
    } catch (err) {
      // Que no quede una familia vacía si falló el alta de su primer integrante.
      if (familiaNuevaId) await admin.from("familias").delete().eq("id", familiaNuevaId);
      errores.push({ fila: numeroFila, motivo: err.message });
    }
  }

  revalidatePath("/admin/miembros");
  revalidatePath("/admin/familias");

  return { creados, duplicados, familiasCreadas, recuperados, errores };
}
