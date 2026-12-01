// Buscador de la Bitácora: corre en el celular. Cada palabra tiene que estar en
// el título, la descripción, las etiquetas o el texto del documento, sin
// importar acentos ni mayúsculas. Primero van las que coinciden en el título.
export const normalizar = (t) => String(t ?? "").toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

export function buscarTarjetas(tarjetas, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return [];
  const contieneTodas = (texto) => palabras.every((p) => texto.includes(p));
  return tarjetas
    .map((t) => ({
      tarjeta: t,
      enTitulo: contieneTodas(normalizar(t.titulo)),
      todo: normalizar([t.titulo, t.descripcion, (t.etiquetas ?? []).join(" "), t.texto_busqueda].join(" ")),
    }))
    .filter((r) => contieneTodas(r.todo))
    .sort((a, b) => Number(b.enTitulo) - Number(a.enTitulo))
    .map((r) => r.tarjeta);
}
