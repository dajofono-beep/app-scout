// Reglas de Sugerencias que comparten las familias y la Administración.
// Los largos máximos también están en la base (migración 046).

export const TEMAS = [
  { id: "app", texto: "La aplicación" },
  { id: "grupo", texto: "El Grupo" },
];

export const MAX_TEXTO = 1000;
export const MAX_RESPUESTA = 500;
export const MAX_POR_DIA = 5;
export const POR_PAGINA = 5;

// La página pedida se acomoda a las que hay (la lista puede haber cambiado).
export function paginar(lista, pedida) {
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pagina = Math.min(Math.max(Math.trunc(Number(pedida)) || 1, 1), paginas);
  return { pagina, paginas, items: lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA) };
}

export const textoTema = (id) => TEMAS.find((t) => t.id === id)?.texto ?? id;

export function estadoDe({ respuesta, leida_at }) {
  if (respuesta) return "respondida";
  return leida_at ? "leida" : "nueva";
}

export const fechaSugerencia = (iso) =>
  new Date(iso).toLocaleDateString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
