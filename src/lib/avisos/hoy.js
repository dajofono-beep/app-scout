// "Hoy" en Argentina como "AAAA-MM-DD". El servidor corre en hora UTC: sin
// esto, desde las 21 h ya figuraría el día siguiente.
export function hoyArgentina(ahora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

// Quienes cumplen años hoy. miembros: [{ id, rama_id, fecha_nacimiento, ... }]
export function cumpleanosDeHoy(miembros, hoy) {
  const mesDia = hoy.slice(5);
  return (miembros ?? []).filter((m) => m.fecha_nacimiento?.slice(5, 10) === mesDia);
}

// Fechas importantes vigentes hoy (pueden durar varios días).
export function fechasDeHoy(fechas, hoy) {
  return (fechas ?? []).filter((f) => f.fecha_inicio <= hoy && hoy <= f.fecha_fin);
}

// Claves de las novedades de Social de hoy para un miembro: los cumpleaños de
// su rama y las fechas importantes. Una fecha de varios días conserva la misma
// clave, así que avisa una sola vez.
export function novedadesSocial({ miembros, fechas, ramaId, hoy }) {
  const anio = hoy.slice(0, 4);
  return [
    ...cumpleanosDeHoy(miembros, hoy)
      .filter((m) => ramaId && m.rama_id === ramaId)
      .map((m) => `cumple:${m.id}:${anio}`),
    ...fechasDeHoy(fechas, hoy).map((f) => `fecha:${f.id}:${f.fecha_inicio}`),
  ];
}
