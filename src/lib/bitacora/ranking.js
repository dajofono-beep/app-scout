// Ranking de "El desafío del Libertador" para Administración. Funciones puras.

export const VISTAS = [
  { id: "5", texto: "Los 5 primeros", limite: 5 },
  { id: "10", texto: "Los 10 primeros", limite: 10 },
  { id: "todos", texto: "Todos los miembros", limite: null },
];

// Ordena por puntos (y por nombre entre quienes empatan). Quienes empatan
// comparten puesto (1, 1, 3...) y quien no sumó puntos queda sin puesto.
export function armarRanking(miembros, resultados, premios) {
  const puntos = new Map();
  for (const r of resultados) puntos.set(r.miembro_id, (puntos.get(r.miembro_id) ?? 0) + r.puntos);

  const insignias = new Map();
  for (const p of premios) {
    if (!insignias.has(p.miembro_id)) insignias.set(p.miembro_id, new Set());
    insignias.get(p.miembro_id).add(p.categoria);
  }

  const filas = miembros
    .map((m) => ({
      ...m,
      puntos: puntos.get(m.id) ?? 0,
      insignias: insignias.get(m.id) ?? new Set(),
    }))
    .sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre, "es"));

  let puesto = 0;
  return filas.map((f, i) => {
    if (f.puntos === 0) return { ...f, puesto: null };
    if (i === 0 || f.puntos !== filas[i - 1].puntos) puesto = i + 1;
    return { ...f, puesto };
  });
}

// "Los 5 primeros" son los que están hasta el puesto 5: si hay un empate en
// ese puesto, entran todos los empatados.
export function recortarRanking(ranking, limite) {
  return limite ? ranking.filter((f) => f.puesto !== null && f.puesto <= limite) : ranking;
}
