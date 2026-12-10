// Reglas de las notificaciones, sin acceso a la base: a quién le toca cada
// aviso y qué dice. El texto se ve en la pantalla bloqueada del teléfono, por
// eso no lleva el contenido de los mensajes ni apellidos completos.

// Servidores de notificaciones de los navegadores. Se aceptan solo estos para
// que nadie pueda hacer que la app envíe pedidos a una dirección cualquiera.
const SERVIDORES = [
  "fcm.googleapis.com",
  ".push.services.mozilla.com",
  ".push.apple.com",
  ".notify.windows.com",
];

export function endpointValido(endpoint) {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === "https:" &&
      SERVIDORES.some((s) => (s.startsWith(".") ? url.hostname.endsWith(s) : url.hostname === s))
    );
  } catch {
    return false;
  }
}

// item: mensaje o encuesta (destinatario_tipo/destinatario_id).
export function esDestinatario(item, miembro) {
  switch (item.destinatario_tipo) {
    case "todos":
      return true;
    case "rama":
      return miembro.rama_id === item.destinatario_id;
    case "familia":
      return miembro.familia_id === item.destinatario_id;
    case "miembro":
      return miembro.id === item.destinatario_id;
    default:
      return false;
  }
}

// Un teléfono lo usa toda la familia: recibe el aviso si le corresponde a
// cualquiera de los hermanos (miembros activos con la misma familia). Quien no
// tiene familia cargada cuenta solo.
export function esDestinatarioDeFamilia(item, hermanos) {
  return hermanos.some((miembro) => esDestinatario(item, miembro));
}

// A quién va dirigido, para el título del aviso: el nombre de pila del
// participante, el nombre de la rama, "tu familia", o nada si es para todos
// (o si no se pudo averiguar el nombre).
export function textoDestino(item, { nombreMiembro, nombreRama } = {}) {
  switch (item.destinatario_tipo) {
    case "miembro":
      return nombreMiembro ?? "";
    case "rama":
      return nombreRama ?? "";
    case "familia":
      return "tu familia";
    default:
      return "";
  }
}

const PUBLICACIONES = {
  mensaje: { titulo: "Nuevo mensaje", url: "/mi-cuenta?tab=mensajes", fin: "fecha_fin" },
  encuesta: { titulo: "Nueva encuesta", url: "/mi-cuenta?tab=encuestas", fin: "fecha_cierre" },
};

export function vigente(tipo, item, hoy) {
  const fin = item[PUBLICACIONES[tipo].fin];
  return Boolean(item.activo) && item.fecha_inicio <= hoy && (!fin || fin >= hoy);
}

export function avisoPublicacion(tipo, item, destino = "") {
  const { titulo, url } = PUBLICACIONES[tipo];
  return {
    titulo: destino ? `${titulo} para ${destino}` : titulo,
    cuerpo: item.titulo,
    url,
    clave: `${tipo}:${item.id}`,
  };
}

const nombreCorto = (m) => `${m.nombre} ${m.apellido?.[0] ?? ""}.`;

function enumerar(nombres) {
  if (nombres.length < 2) return nombres[0] ?? "";
  return `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}

// Aviso de cumpleaños para un miembro: quienes cumplen en su rama, sin
// contarlo. Devuelve null si no hay a quién saludar.
export function avisoCumpleanos(cumplen, miembro, hoy) {
  const otros = cumplen.filter(
    (c) => c.id !== miembro.id && miembro.rama_id && c.rama_id === miembro.rama_id
  );
  if (otros.length === 0) return null;
  const verbo = otros.length === 1 ? "cumple" : "cumplen";
  return {
    titulo: "Cumpleaños en tu rama",
    cuerpo: `Hoy ${verbo} años ${enumerar(otros.map(nombreCorto))}`,
    url: "/mi-cuenta?tab=social",
    clave: `cumpleanos:${hoy}`,
  };
}

export function avisoSaludo(miembro, hoy) {
  return {
    titulo: `¡Feliz cumpleaños, ${miembro.nombre}!`,
    cuerpo: "El Grupo Scout Libertador San Martín te desea un muy buen día.",
    url: "/mi-cuenta?tab=social",
    clave: `saludo:${hoy}`,
  };
}

export function avisoFecha(fecha) {
  const texto = (fecha.mensaje ?? "").trim();
  return {
    titulo: `Hoy: ${fecha.nombre}`,
    cuerpo: texto.length > 120 ? `${texto.slice(0, 117)}…` : texto,
    url: "/mi-cuenta?tab=social",
    clave: `fecha:${fecha.id}:${fecha.fecha_inicio}`,
  };
}
