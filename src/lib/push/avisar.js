import { leerTodo } from "@/lib/supabase/leer-todo";
import { createAdminClient } from "@/lib/supabase/admin";
import { cumpleanosDeHoy, fechasDeHoy, hoyArgentina } from "@/lib/avisos/hoy";
import { enviar, pushConfigurado } from "./enviar";
import * as reglas from "./reglas";

// Quién recibe cada notificación y control de no repetir (solo servidor).
// "admin" es el cliente con service role.

async function leer(consulta) {
  const { data, error } = await leerTodo(consulta);
  if (error) throw new Error(error.message);
  return data;
}

// Dispositivos de miembros activos, cada uno con su miembro (el último que
// ingresó o activó los avisos) y los hermanos de su familia, incluido él:
// el teléfono lo usa toda la familia.
async function dispositivos(admin) {
  const [filas, activos] = await Promise.all([
    leer(() =>
      admin
        .from("push_suscripciones")
        .select("endpoint, p256dh, auth, miembros!inner(id, nombre, rama_id, familia_id, activo)")
        .eq("miembros.activo", true)
        .order("endpoint")
    ),
    leer(() =>
      admin.from("miembros").select("id, nombre, rama_id, familia_id").eq("activo", true).order("id")
    ),
  ]);
  const porFamilia = new Map();
  for (const m of activos) {
    if (m.familia_id) porFamilia.set(m.familia_id, [...(porFamilia.get(m.familia_id) ?? []), m]);
  }
  return filas.map(({ miembros, ...suscripcion }) => ({
    suscripcion,
    miembro: miembros,
    hermanos: (miembros.familia_id && porFamilia.get(miembros.familia_id)) || [miembros],
  }));
}

// Nombre de pila del participante o nombre de la rama a quien va dirigido un
// mensaje o una encuesta, para el título del aviso.
async function destinoDe(admin, item) {
  const tipo = item.destinatario_tipo;
  if (tipo !== "miembro" && tipo !== "rama") return reglas.textoDestino(item);
  const { data } =
    tipo === "miembro"
      ? await admin.from("miembros").select("nombre").eq("id", item.destinatario_id).maybeSingle()
      : await admin.from("ramas").select("nombre").eq("id", item.destinatario_id).maybeSingle();
  return reglas.textoDestino(item, { nombreMiembro: data?.nombre, nombreRama: data?.nombre });
}

// Anota las claves como avisadas y devuelve solo las que no lo estaban. Se
// anota antes de enviar para que dos procesos no avisen lo mismo.
async function reclamar(admin, claves) {
  if (claves.length === 0) return new Set();
  const { data, error } = await admin
    .from("push_enviados")
    .upsert(
      claves.map((clave) => ({ clave })),
      { onConflict: "clave", ignoreDuplicates: true }
    )
    .select("clave");
  if (error) throw new Error(error.message);
  return new Set(data.map((f) => f.clave));
}

const paraDestinatarios = (lista, item, aviso) =>
  lista
    .filter(({ hermanos }) => reglas.esDestinatarioDeFamilia(item, hermanos))
    .map(({ suscripcion }) => ({ suscripcion, aviso }));

// Deja anotado en push_enviados qué pasó con un aviso (a cuántos dispositivos,
// cuántos aceptó el servicio de Google y qué errores dio). Si la fila ya existe
// (la clave se anota antes de enviar) solo se completa el resultado. Si la
// columna resultado todavía no existe, o falla, solo se informa en el log.
async function anotarResultado(admin, clave, resultado) {
  console.log("Aviso", clave, JSON.stringify(resultado));
  const { error } = await admin.from("push_enviados").upsert({ clave, resultado }, { onConflict: "clave" });
  if (error) console.error("No se pudo anotar el resultado del aviso:", error.message);
}

// Avisa un mensaje o una encuesta recién guardados, si ya están publicados.
// Los programados para más adelante los toma la tarea diaria. Nunca falla
// hacia afuera: un problema al avisar no puede romper el guardado.
export async function avisarPublicacion(tipo, id) {
  if (!pushConfigurado()) return;
  try {
    const admin = createAdminClient();
    const tabla = tipo === "mensaje" ? "mensajes" : "encuestas";
    const { data: item } = await admin.from(tabla).select("*").eq("id", id).maybeSingle();
    if (!item || !reglas.vigente(tipo, item, hoyArgentina())) return;

    const aviso = reglas.avisoPublicacion(tipo, item, await destinoDe(admin, item));
    const nuevas = await reclamar(admin, [aviso.clave]);
    if (!nuevas.has(aviso.clave)) return;

    const inicio = Date.now();
    const lista = await dispositivos(admin);
    const envios = paraDestinatarios(lista, item, aviso);
    const { enviadas, errores, vencidas } = await enviar(admin, envios);
    await anotarResultado(admin, aviso.clave, {
      dispositivos: lista.length,
      destinatarios: envios.length,
      enviadas,
      errores,
      vencidas,
      ms: Date.now() - inicio,
    });
  } catch (err) {
    console.error(`No se pudo avisar (${tipo} ${id}):`, err.message);
  }
}

// Avisa a la familia que respondieron su sugerencia. Una sola vez: corregir la
// respuesta no vuelve a notificar. Con la sección apagada no se avisa, porque
// no tendrían dónde leerla. Nunca falla hacia afuera.
export async function avisarRespuesta(id) {
  if (!pushConfigurado()) return;
  try {
    const admin = createAdminClient();
    const [{ data: sugerencia }, { data: config }] = await Promise.all([
      admin.from("sugerencias").select("miembro_id, respuesta, miembros(nombre)").eq("id", id).maybeSingle(),
      admin.from("configuracion").select("sugerencias_visible").eq("id", 1).maybeSingle(),
    ]);
    if (!sugerencia?.respuesta || !config?.sugerencias_visible) return;

    const aviso = reglas.avisoRespuesta(id, sugerencia.miembros?.nombre);
    const nuevas = await reclamar(admin, [aviso.clave]);
    if (!nuevas.has(aviso.clave)) return;

    const inicio = Date.now();
    const lista = await dispositivos(admin);
    const destino = { destinatario_tipo: "miembro", destinatario_id: sugerencia.miembro_id };
    const envios = paraDestinatarios(lista, destino, aviso);
    const { enviadas, errores, vencidas } = await enviar(admin, envios);
    await anotarResultado(admin, aviso.clave, {
      dispositivos: lista.length,
      destinatarios: envios.length,
      enviadas,
      errores,
      vencidas,
      ms: Date.now() - inicio,
    });
  } catch (err) {
    console.error(`No se pudo avisar la respuesta (${id}):`, err.message);
  }
}

// Lo que corresponde avisar hoy: publicaciones que empiezan, cumpleaños y
// fechas importantes. Se puede correr varias veces sin repetir.
export async function avisosDelDia() {
  if (!pushConfigurado()) return { configurado: false };
  const admin = createAdminClient();
  const hoy = hoyArgentina();

  const [lista, mensajes, encuestas, miembros, fechas] = await Promise.all([
    dispositivos(admin),
    leer(() => admin.from("mensajes").select("*").eq("activo", true).lte("fecha_inicio", hoy).order("id")),
    leer(() => admin.from("encuestas").select("*").eq("activo", true).lte("fecha_inicio", hoy).order("id")),
    leer(() =>
      admin.from("miembros").select("id, nombre, apellido, rama_id, fecha_nacimiento").eq("activo", true).order("id")
    ),
    leer(() => admin.from("fechas_importantes").select("*").eq("activo", true).order("id")),
  ]);

  const vigentes = [
    ...mensajes.map((item) => ({ tipo: "mensaje", item })),
    ...encuestas.map((item) => ({ tipo: "encuesta", item })),
  ]
    .filter(({ tipo, item }) => reglas.vigente(tipo, item, hoy));
  const publicaciones = await Promise.all(
    vigentes.map(async ({ tipo, item }) => ({
      item,
      aviso: reglas.avisoPublicacion(tipo, item, await destinoDe(admin, item)),
    }))
  );
  const deHoy = fechasDeHoy(fechas, hoy).map(reglas.avisoFecha);
  const cumplen = cumpleanosDeHoy(miembros, hoy);
  const claveCumple = (m) => `cumple:${m.id}:${hoy.slice(0, 4)}`;

  const nuevas = await reclamar(admin, [
    ...publicaciones.map((p) => p.aviso.clave),
    ...deHoy.map((a) => a.clave),
    ...cumplen.map(claveCumple),
  ]);
  const cumplenNuevos = cumplen.filter((m) => nuevas.has(claveCumple(m)));

  const envios = [
    ...publicaciones
      .filter((p) => nuevas.has(p.aviso.clave))
      .flatMap((p) => paraDestinatarios(lista, p.item, p.aviso)),
    ...deHoy
      .filter((aviso) => nuevas.has(aviso.clave))
      .flatMap((aviso) => lista.map(({ suscripcion }) => ({ suscripcion, aviso }))),
    ...lista.flatMap(({ suscripcion, hermanos }) =>
      reglas.avisosCumpleanos(cumplenNuevos, hermanos, hoy).map((aviso) => ({ suscripcion, aviso }))
    ),
  ];

  // Se envía aviso por aviso para anotar el resultado de cada uno.
  const porAviso = new Map();
  for (const envio of envios) {
    porAviso.set(envio.aviso.clave, [...(porAviso.get(envio.aviso.clave) ?? []), envio]);
  }
  let enviadas = 0;
  const errores = [];
  for (const [clave, grupo] of porAviso) {
    const inicio = Date.now();
    const r = await enviar(admin, grupo);
    enviadas += r.enviadas;
    errores.push(...r.errores);
    await anotarResultado(admin, clave, {
      origen: "tarea diaria",
      dispositivos: lista.length,
      destinatarios: grupo.length,
      enviadas: r.enviadas,
      errores: r.errores,
      vencidas: r.vencidas,
      ms: Date.now() - inicio,
    });
  }
  return { configurado: true, dispositivos: lista.length, enviadas, errores };
}
