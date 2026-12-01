// Reglas del desafío que comparten el editor y el servidor. La base vuelve a
// controlar lo importante (migraciones 041 y 042).
export const MAX_ENUNCIADO = 200;
export const MAX_RESPUESTA = 120;
export const MAX_EXPLICACION = 300;
export const PUNTOS_PRIMER_INTENTO = 10;
export const PUNTOS_REINTENTO = 5;

// Una pregunta en el editor: tres respuestas y la posición (0 a 2) de la correcta.
export const preguntaVacia = () => ({ enunciado: "", opciones: ["", "", ""], correcta: null, explicacion: "" });
export const desafioVacio = () => [preguntaVacia(), preguntaVacia(), preguntaVacia()];
export const copiarDesafio = (slots) => slots.map((q) => ({ ...q, opciones: [...q.opciones] }));

export const estaVacia = (q) =>
  !q.enunciado.trim() && !q.explicacion.trim() && q.opciones.every((o) => !o.trim()) && q.correcta === null;

// Lo primero que le falta a una pregunta para estar completa, o null.
export function faltaEn(q) {
  if (!q.enunciado.trim()) return "el enunciado";
  const llenas = q.opciones.map((o) => o.trim()).filter(Boolean);
  if (llenas.length < 3) return "las tres respuestas";
  if (new Set(llenas.map((o) => o.toLowerCase())).size < 3) return "que las tres respuestas sean distintas";
  if (q.correcta === null) return "marcar la respuesta correcta";
  if (!q.explicacion.trim()) return "la explicación";
  return null;
}

export const estadoDeDesafio = (slots) =>
  slots.every(estaVacia) ? "sin" : slots.every((q) => !faltaEn(q)) ? "listo" : "incompleto";

export function primerFaltante(slots) {
  const i = slots.findIndex((q) => !estaVacia(q) && faltaEn(q));
  const vacia = slots.findIndex(estaVacia);
  if (i >= 0) return `pregunta ${i + 1}: falta ${faltaEn(slots[i])}`;
  if (vacia >= 0 && !slots.every(estaVacia)) return `pregunta ${vacia + 1}: está vacía`;
  return null;
}

// Lo que se manda a la base: solo las preguntas con algo escrito, numeradas
// por su lugar. Si no hay ninguna, se vacía el desafío.
export function aPedido(slots) {
  return slots
    .map((q, i) => ({ q, orden: i + 1 }))
    .filter(({ q }) => !estaVacia(q))
    .map(({ q, orden }) => ({
      orden,
      enunciado: q.enunciado.trim(),
      explicacion: q.explicacion.trim(),
      correcta: q.correcta,
      opciones: q.opciones.map((o) => o.trim()),
    }));
}

// De las filas de la base (preguntas con respuestas y clave) al editor.
export function desdeBase(preguntas = []) {
  const slots = desafioVacio();
  for (const p of preguntas) {
    const i = p.orden - 1;
    if (i < 0 || i > 2) continue;
    const opciones = [...(p.bitacora_opciones ?? [])].sort((a, b) => a.orden - b.orden);
    const clave = Array.isArray(p.bitacora_claves) ? p.bitacora_claves[0] : p.bitacora_claves;
    slots[i] = {
      enunciado: p.enunciado ?? "",
      opciones: [0, 1, 2].map((k) => opciones[k]?.texto ?? ""),
      correcta: clave?.opcion_correcta ? opciones.findIndex((o) => o.id === clave.opcion_correcta) : null,
      explicacion: clave?.explicacion ?? "",
    };
    if (slots[i].correcta === -1) slots[i].correcta = null;
  }
  return slots;
}
