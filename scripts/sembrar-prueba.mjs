// Carga datos INVENTADOS en el proyecto de prueba, que tiene que estar sin
// miembros. Las contraseñas de las familias son sus DNI ficticios.
import { createClient } from "@supabase/supabase-js";
import { entornoPrueba } from "./entorno-prueba.mjs";

const env = entornoPrueba();
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function ok(consulta) {
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  return data;
}
const insertar = (tabla, filas) => ok(db.from(tabla).insert(filas).select());

if ((await ok(db.from("miembros").select("id").limit(1))).length) {
  throw new Error("El proyecto de prueba ya tiene miembros");
}

const ramas = Object.fromEntries((await ok(db.from("ramas").select("id, nombre"))).map((r) => [r.nombre, r.id]));
const [aguirre, benitez] = await insertar("familias", [{ nombre: "Aguirre" }, { nombre: "Benítez" }]);

// [apellido, nombre, dni, rama, nacimiento, familia, orden]
const personas = [
  ["Aguirre", "Lucía", "10000001", "Manada", "2017-04-12", aguirre.id, 1],
  ["Aguirre", "Tomás", "10000002", "Unidad Scout", "2013-09-30", aguirre.id, 2],
  ["Benítez", "Camila", "10000003", "Manada", "2018-01-22", benitez.id, 1],
  ["Benítez", "Joaquín", "10000004", "Caminantes", "2010-06-05", benitez.id, 2],
  ["Benítez", "Sofía", "10000005", "Rovers", "2007-11-17", benitez.id, 3],
  ["Castro", "Mateo", "10000006", "Unidad Scout", "2012-02-28", null, null],
  ["Duarte", "Valentina", "10000007", "Caminantes", "2009-08-14", null, null],
  ["Escobar", "Bruno", "10000008", "Rovers", "2006-12-03", null, null],
  ["Ferreyra", "Paula", "10000009", "Adultos", "1988-05-19", null, null],
  ["Giménez", "Nicolás", "10000010", "Manada", "2017-10-08", null, null],
];

const miembros = [];
for (const [apellido, nombre, dni, rama, fecha_nacimiento, familia_id, orden_familia] of personas) {
  const [m] = await insertar("miembros", { apellido, nombre, dni, rama_id: ramas[rama], fecha_nacimiento, familia_id, orden_familia });
  const { data, error } = await db.auth.admin.createUser({ email: `m${m.id}@grupo.local`, password: dni, email_confirm: true });
  if (error) throw new Error(error.message);
  await ok(db.from("miembros").update({ auth_user_id: data.user.id }).eq("id", m.id));
  miembros.push(m);
}

const [afiliacion, campamento] = await insertar("productos", [
  { nombre: "Afiliación 2026", importe: 30000, fecha_vencimiento: "2026-04-10", alerta_vencimiento: true, es_cuotable: false, cantidad_cuotas: null, aplica_descuento_hermanos: false },
  { nombre: "Campamento de Verano", importe: 70000, fecha_vencimiento: "2027-01-09", alerta_vencimiento: true, es_cuotable: true, cantidad_cuotas: 7, aplica_descuento_hermanos: false },
]);

const cargos = [];
for (const m of miembros) {
  cargos.push({ miembro_id: m.id, producto_id: afiliacion.id, concepto: afiliacion.nombre, importe: 30000, fecha: "2026-03-05", fecha_vencimiento: afiliacion.fecha_vencimiento });
  for (let n = 1; n <= 7; n++) {
    cargos.push({ miembro_id: m.id, producto_id: campamento.id, concepto: `${campamento.nombre} (cuota ${n}/7)`, importe: 10000, fecha: `2026-${String(n + 5).padStart(2, "0")}-05`, fecha_vencimiento: campamento.fecha_vencimiento });
  }
}
// Un cargo manual de cada tipo: deuda y saldo a favor.
cargos.push({ miembro_id: miembros[5].id, concepto: "Deuda 2025", importe: 25000, fecha: "2026-03-01" });
cargos.push({ miembro_id: miembros[0].id, concepto: "Venta de dulce de leche", importe: -12000, fecha: "2026-07-20" });
await insertar("cargos", cargos);

// Un pago completo, uno parcial y uno con comprobante.
const pagos = await insertar("pagos", [
  { miembro_id: miembros[0].id, importe: 100000, fecha_pago: "2026-08-10", medio_pago: "Transferencia" },
  { miembro_id: miembros[2].id, importe: 45000, fecha_pago: "2026-05-15", medio_pago: "Efectivo" },
  { miembro_id: miembros[5].id, importe: 30000, fecha_pago: "2026-06-02", medio_pago: "Transferencia" },
]);
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC", "base64");
const ruta = `${pagos[2].id}/comprobante.png`;
await ok(db.storage.from("comprobantes").upload(ruta, png, { contentType: "image/png" }));
await ok(db.from("pagos").update({ comprobante_url: ruta }).eq("id", pagos[2].id));

console.log(`Listo: ${miembros.length} miembros, 2 familias, 2 conceptos, ${cargos.length} cargos y ${pagos.length} pagos.`);
