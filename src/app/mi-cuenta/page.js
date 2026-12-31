import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { urlFirmadaComprobante } from "@/lib/supabase/comprobantes";
import CuentaTabs from "./cuenta-tabs";
import MovimientosPanel from "./movimientos-panel";
import PagoForm from "./pago-form";
import Social from "./social";
import Mensajes from "./mensajes";
import EncuestasLista from "./encuestas-lista";
import Sugerencias from "./sugerencias";
import CuentaNav from "./cuenta-nav";
import { InvitacionNotificaciones } from "./notificaciones";
import TarjetaSaldo from "./tarjeta-saldo";
import { calcularVencimientos } from "./proximo-vencimiento";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import { hoyArgentina, novedadesSocial } from "@/lib/avisos/hoy";
import { estadoDe, fechaSugerencia } from "@/lib/sugerencias";

export default async function MiCuentaPage({ searchParams }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    // Quien llega desde una notificación sin sesión vuelve a esa sección.
    const { tab } = await searchParams;
    redirect(tab ? `/?next=${encodeURIComponent(`/mi-cuenta?tab=${tab}`)}` : "/");
  }

  const admin = createAdminClient();

  // Primera tanda: todo lo que no depende de saber quién soy ni de mi
  // familia se pide junto, en vez de una consulta atrás de otra (cada una
  // cuesta un viaje de ida y vuelta a la base). La RLS es la que recorta
  // cada lista a lo que esta familia puede ver.
  const [
    { data: miembro },
    { data: familiares },
    { data: miembrosSocial },
    { data: fechasImportantesTodas },
    { data: ramasSocial },
    { data: perfilesSocial },
    { data: mediosPago },
    { data: productosVencimiento },
    { data: mensajes },
    { data: lecturas },
    { data: adjuntos },
    { data: config },
    { data: encuestas },
    { data: respuestasPropias },
    { data: datosPuntaje },
    { data: sugerencias },
  ] = await Promise.all([
    supabase
      .from("miembros")
      .select("*, ramas(nombre)")
      .eq("auth_user_id", user.id)
      .maybeSingle(),
    // RLS ya devuelve exactamente los miembros de mi misma familia (o solo yo,
    // si no tengo familia asignada).
    supabase
      .from("miembros")
      .select("id, nombre, apellido")
      .order("orden_familia", { ascending: true, nullsFirst: false })
      .order("apellido"),
    supabase
      .from("miembros_social")
      .select("id, nombre, apellido, rama_id, fecha_nacimiento"),
    supabase
      .from("fechas_importantes")
      .select("*")
      .eq("activo", true)
      .order("fecha_inicio"),
    supabase.from("ramas").select("id, nombre"),
    // La vista ya entrega teléfono y redes solo de quienes eligieron
    // mostrarlos (y siempre los míos): el opt-out de contacto se aplica en
    // la base, no acá (ver migración 038).
    supabase.from("perfiles_directorio").select("*"),
    supabase
      .from("medios_pago")
      .select("id, nombre")
      .eq("habilitado", true)
      .order("orden"),
    // `productos` es de lectura solo para administradores (RLS), así que
    // se resuelve con el cliente admin — mismo caso que `familias` más
    // abajo.
    admin.from("productos").select("id, fecha_vencimiento, alerta_vencimiento"),
    // La RLS de mensaje_lecturas ya deja pasar solo las marcas de mi
    // familia (o las mías, si no tengo familia), así que alcanza con pedirlas
    // todas. mensaje_adjuntos sigue el mismo criterio: la RLS solo deja
    // pasar los de los mensajes que esta familia puede ver.
    supabase.from("mensajes").select("*").order("created_at", { ascending: false }),
    supabase.from("mensaje_lecturas").select("mensaje_id"),
    supabase
      .from("mensaje_adjuntos")
      .select("id, mensaje_id, nombre, tamano")
      .order("created_at"),
    // "*": si falta una columna nueva no se pierden las demás banderas.
    supabase
      .from("configuracion")
      .select("*")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("encuestas")
      .select("id, titulo, created_at, alcance_respuesta")
      .order("created_at", { ascending: false }),
    supabase.from("encuesta_respuestas").select("encuesta_id, miembro_id, familia_id"),
    // Puntaje propio para el ícono del desafío. Si falla, el ícono no se
    // muestra y el resto de la pantalla sigue igual.
    supabase.rpc("bitacora_mi_puntaje"),
    // La RLS devuelve las propias y las de los hermanos.
    supabase.from("sugerencias").select("*").order("created_at", { ascending: false }),
  ]);
  if (!miembro) redirect("/");

  const idsFamiliares = (familiares ?? []).map((m) => m.id);
  const esFamiliaConVarios = idsFamiliares.length > 1;

  const nombrePorId = Object.fromEntries(
    (familiares ?? []).map((m) => [m.id, `${m.apellido}, ${m.nombre}`])
  );

  // Segunda tanda: lo que necesita mi id, mi familia o la configuración.
  // La tabla `familias` es de solo lectura para el admin (RLS), así que
  // el nombre de "mis hermanos" se resuelve con el cliente admin en
  // vez de con una consulta directa del lado de la familia.
  const [
    { data: perfil },
    { data: saldos },
    { data: cargos },
    { data: pagos },
    nombreFamiliaPropia,
    linkGrupoWhatsapp,
  ] = await Promise.all([
    supabase.from("perfiles").select("foto_url").eq("miembro_id", miembro.id).maybeSingle(),
    supabase.from("saldos_miembros").select("*").in("miembro_id", idsFamiliares),
    supabase
      .from("cargos")
      .select("*")
      .in("miembro_id", idsFamiliares)
      .order("fecha", { ascending: false }),
    supabase
      .from("estado_pagos")
      .select("*")
      .in("miembro_id", idsFamiliares)
      .order("fecha_pago", { ascending: false }),
    miembro.familia_id
      ? admin
          .from("familias")
          .select("nombre")
          .eq("id", miembro.familia_id)
          .maybeSingle()
          .then(({ data }) => data?.nombre ?? null)
      : null,
    config?.grupos_padres_visible && miembro.rama_id
      ? supabase
          .from("grupos_whatsapp")
          .select("link")
          .eq("rama_id", miembro.rama_id)
          .maybeSingle()
          .then(({ data }) => data?.link ?? null)
      : null,
  ]);

  // familiares ya viene ordenado por orden_familia (1º primero), que es
  // quien más paga según la escala de descuento por hermanos.
  const saldosOrdenados = idsFamiliares
    .map((id) => (saldos ?? []).find((s) => s.miembro_id === id))
    .filter(Boolean);

  const pagosConComprobante = await Promise.all(
    (pagos ?? []).map(async (p) => ({
      ...p,
      comprobante_href: p.comprobante_url
        ? await urlFirmadaComprobante(admin, p.comprobante_url)
        : null,
    }))
  );

  const hoy = new Date();
  // Social usa el día de Argentina, no el del servidor (UTC).
  const hoyLocal = hoyArgentina(hoy);
  const [anioActual, mesHoy, diaActual] = hoyLocal.split("-").map(Number);
  const mesActual = mesHoy - 1;

  const cumpleanosTodos = (miembrosSocial ?? [])
    .filter((m) => m.fecha_nacimiento)
    .map((m) => {
      const [, mesNac, diaNac] = m.fecha_nacimiento.split("-").map(Number);
      return { id: m.id, nombre: `${m.nombre} ${m.apellido}`, mes: mesNac, dia: diaNac };
    });

  const nombreRamaPorId = Object.fromEntries(
    (ramasSocial ?? []).map((r) => [r.id, r.nombre])
  );

  const perfilPorMiembroId = Object.fromEntries(
    (perfilesSocial ?? []).map((p) => [p.miembro_id, p])
  );

  const directorio = (miembrosSocial ?? []).map((m) => {
    const perfilMiembro = perfilPorMiembroId[m.id];
    const [, cumpleMes, cumpleDia] = m.fecha_nacimiento
      ? m.fecha_nacimiento.split("-").map(Number)
      : [null, null, null];
    return {
      id: m.id,
      nombre: `${m.nombre} ${m.apellido}`,
      ramaId: m.rama_id,
      ramaNombre: nombreRamaPorId[m.rama_id] ?? "",
      cumpleMes,
      cumpleDia,
      fotoUrl: perfilMiembro?.foto_url ?? null,
      telefono: perfilMiembro?.telefono ?? null,
      redSocial1: perfilMiembro?.red_social_1 ?? null,
      redSocial2: perfilMiembro?.red_social_2 ?? null,
      redSocial3: perfilMiembro?.red_social_3 ?? null,
    };
  });

  const saldoTotal = (saldos ?? []).reduce((acc, s) => acc + Number(s.saldo), 0);
  const pendienteTotal = (saldos ?? []).reduce(
    (acc, s) => acc + Number(s.total_pagos_pendientes),
    0
  );

  const panelPago = (
    <PagoForm
      esFamiliaConVarios={esFamiliaConVarios}
      familiares={familiares}
      miembroId={miembro.id}
      mediosPago={mediosPago ?? []}
    />
  );

  const cargosActivos = (cargos ?? []).filter((c) => c.estado === "activo");
  const totalCargos = cargosActivos.reduce((acc, c) => acc + Number(c.importe), 0);
  const pagosAcreditados = (pagos ?? []).filter((p) => p.estado_efectivo === "acreditado");
  const pagadoTotal = pagosAcreditados.reduce((acc, p) => acc + Number(p.importe), 0);
  const pagosRealizados = pagadoTotal + pendienteTotal;

  const vencimientos = calcularVencimientos({
    familiares: familiares ?? [],
    cargos: cargos ?? [],
    pagosAcreditados,
    productos: productosVencimiento ?? [],
    nombrePorId,
    hoyIso: hoyLocal,
  });

  const panelMovimientos = (
    <MovimientosPanel
      cargos={cargos ?? []}
      pagosConComprobante={pagosConComprobante}
      familiares={familiares ?? []}
      hoyIso={hoyLocal}
    />
  );

  const panelSocial = (
    <Social
      cumpleanosTodos={cumpleanosTodos}
      fechasImportantesTodas={fechasImportantesTodas ?? []}
      anio={anioActual}
      mes={mesActual}
      diaHoy={diaActual}
      directorio={directorio}
      ramasDirectorio={ramasSocial ?? []}
    />
  );

  const mensajesLeidos = new Set((lecturas ?? []).map((l) => l.mensaje_id));
  const adjuntosPorMensaje = {};
  for (const a of adjuntos ?? []) {
    (adjuntosPorMensaje[a.mensaje_id] ??= []).push(a);
  }

  function etiquetaDestinatario(m) {
    if (m.destinatario_tipo === "todos") return "Todos";
    if (m.destinatario_tipo === "rama") return `Rama: ${miembro.ramas?.nombre ?? ""}`;
    if (m.destinatario_tipo === "familia") return `Hermanos: ${nombreFamiliaPropia ?? ""}`;
    // "miembro": por la política de RLS, si veo este mensaje es porque
    // destinatario_id soy yo mismo.
    return `${miembro.apellido}, ${miembro.nombre}`;
  }

  const mensajesConDestinatario = (mensajes ?? []).map((m) => ({
    ...m,
    destinatarioTexto: etiquetaDestinatario(m),
    leido: mensajesLeidos.has(m.id),
    adjuntos: adjuntosPorMensaje[m.id] ?? [],
  }));

  const panelMensajes = (
    <Mensajes mensajes={mensajesConDestinatario} linkGrupoWhatsapp={linkGrupoWhatsapp} />
  );

  // Mismo criterio de "solo por chico si no tiene familia asignada" que
  // en encuestas/actions.js y las páginas de Encuestas.
  const encuestasConEstado = (encuestas ?? []).map((e) => {
    const porFamilia = e.alcance_respuesta === "familia" && miembro.familia_id;
    const respondida = (respuestasPropias ?? []).some((r) =>
      r.encuesta_id === e.id &&
      (porFamilia ? r.familia_id === miembro.familia_id : r.miembro_id === miembro.id)
    );
    return { ...e, respondida };
  });

  const panelEncuestas = <EncuestasLista encuestas={encuestasConEstado} />;

  const sugerenciasVisible = config?.sugerencias_visible ?? false;
  const nombrePilaPorId = Object.fromEntries((familiares ?? []).map((m) => [m.id, m.nombre]));
  const panelSugerencias = sugerenciasVisible ? (
    <Sugerencias
      sugerencias={(sugerencias ?? []).map((s) => ({
        id: s.id,
        tema: s.tema,
        texto: s.texto,
        fecha: fechaSugerencia(s.created_at),
        autor: nombrePilaPorId[s.miembro_id] ?? "",
        estado: estadoDe(s),
        respuesta: s.respuesta,
      }))}
    />
  ) : null;

  // Indicadores del menú (ver avisos.js).
  const avisos = {
    mensajes: mensajesConDestinatario.filter((m) => !m.leido).map((m) => m.id),
    encuestas: encuestasConEstado.filter((e) => !e.respondida).length,
    social: novedadesSocial({
      miembros: miembrosSocial,
      fechas: fechasImportantesTodas,
      hoy: hoyLocal,
    }),
    sugerencias: sugerenciasVisible
      ? (sugerencias ?? []).filter((s) => s.respuesta).map((s) => s.id)
      : [],
  };

  const panelPrincipal = (
    <div className="space-y-4">
      <InvitacionNotificaciones clavePublica={process.env.VAPID_PUBLIC_KEY ?? null} />

      <TarjetaSaldo
        esFamiliaConVarios={esFamiliaConVarios}
        saldoTotal={saldoTotal}
        totalCargos={totalCargos}
        pagosRealizados={pagosRealizados}
        pendienteTotal={pendienteTotal}
        saldosOrdenados={saldosOrdenados}
        nombrePorId={nombrePorId}
        vencimientos={vencimientos}
      />

      <CuentaTabs panelPago={panelPago} panelMovimientos={panelMovimientos} />
    </div>
  );

  return (
    <CuentaNav
      miembroId={miembro.id}
      avisos={avisos}
      nombreCompleto={`${miembro.apellido}, ${miembro.nombre}`}
      ramaNombre={miembro.ramas?.nombre}
      fotoUrl={perfil?.foto_url ?? null}
      panelPrincipal={panelPrincipal}
      panelSocial={panelSocial}
      panelMensajes={panelMensajes}
      panelEncuestas={panelEncuestas}
      panelSugerencias={panelSugerencias}
      bitacoraVisible={config?.bitacora_visible ?? false}
      franja={resumenPuntaje(datosPuntaje)}
    />
  );
}
