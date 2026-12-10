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

// Dispositivos de miembros activos, cada uno con su miembro.
async function dispositivos(admin) {
  const filas = await leer(() =>
    admin
      .from("push_suscripciones")
      .select("endpoint, p256dh, auth, miembros!inner(id, nombre, rama_id, familia_id, activo)")
      .eq("miembros.activo", true)
      .order("endpoint")
  );
  return filas.map(({ miembros, ...suscripcion }) => ({ suscripcion, miembro: miembros }));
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
    .filter(({ miembro }) => reglas.esDestinatario(item, miembro))
    .map(({ suscripcion }) => ({ suscripcion, aviso }));

// Deja anotado en push_enviados qué pasó con un aviso (a cuántos dispositivos,
// cuántos aceptó el servicio de Google y qué errores dio). Si la columna
// resultado todavía no existe, o falla, solo se informa en el log.
async function anotarResultado(admin, clave, resultado) {
  console.log("Aviso", clave, JSON.stringify(resultado));
  const { error } = await admin.from("push_enviados").update({ resultado }).eq("clave", clave);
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

    const aviso = reglas.avisoPublicacion(tipo, item);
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

  const publicaciones = [
    ...mensajes.map((item) => ({ tipo: "mensaje", item })),
    ...encuestas.map((item) => ({ tipo: "encuesta", item })),
  ]
    .filter(({ tipo, item }) => reglas.vigente(tipo, item, hoy))
    .map(({ tipo, item }) => ({ item, aviso: reglas.avisoPublicacion(tipo, item) }));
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
    ...lista.flatMap(({ suscripcion, miembro }) => {
      const avisos = [reglas.avisoCumpleanos(cumplenNuevos, miembro, hoy)];
      if (cumplenNuevos.some((c) => c.id === miembro.id)) avisos.push(reglas.avisoSaludo(miembro, hoy));
      return avisos.filter(Boolean).map((aviso) => ({ suscripcion, aviso }));
    }),
  ];

  const { enviadas, errores } = await enviar(admin, envios);
  return { configurado: true, dispositivos: lista.length, enviadas, errores };
}
