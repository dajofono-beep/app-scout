// Límites y reglas que usan tanto las pantallas como el servidor. La base y
// los depósitos (migraciones 040 y 041) vuelven a controlar lo importante.
export const BUCKET_PDF = "bitacora-pdf";
export const BUCKET_PORTADAS = "bitacora-portadas";

export const MAX_BYTES_PDF = 10 * 1024 * 1024;
export const AVISO_BYTES_PDF = 1024 * 1024; // Cuida la transferencia mensual.
export const MAX_BYTES_PORTADA = 1024 * 1024;
export const MAX_PAGINAS = 100;
export const PAGINAS_RECOMENDADAS = 4;
export const MAX_TITULO = 70;
export const MAX_DESCRIPCION = 120;
export const MAX_ETIQUETAS = 8;
export const MAX_ETIQUETA = 30;
export const MAX_TEXTO_BUSQUEDA = 20000;
export const PUNTOS_POR_TARJETA = 30;

export const ETIQUETAS_SUGERIDAS = [
  "Mochilas", "Calzado", "Descanso", "Abrigo", "Higiene", "Caminatas", "Campamentos",
];

// Nombres de archivo que genera el servidor al autorizar una subida.
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export const RUTA_PDF = new RegExp(`^${UUID}\\.pdf$`);
export const RUTA_PORTADA = new RegExp(`^${UUID}\\.(webp|jpg)$`);
export const ES_ID = new RegExp(`^${UUID}$`);

export const formatoPeso = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

// Mismo criterio que bitacora_estado_desafio en la base: "sin" no tiene
// preguntas; "listo" son tres preguntas completas, con tres respuestas
// distintas, la correcta y la explicación; si no, "incompleto". Recibe las
// preguntas con sus opciones y su clave anidadas.
export function estadoDesafio(preguntas = []) {
  if (preguntas.length === 0) return "sin";
  const completas = preguntas.filter((p) => {
    const clave = Array.isArray(p.bitacora_claves) ? p.bitacora_claves[0] : p.bitacora_claves;
    const textos = new Set(
      (p.bitacora_opciones ?? []).map((o) => o.texto.trim().toLowerCase()).filter(Boolean),
    );
    return p.enunciado.trim() && clave?.opcion_correcta && clave.explicacion.trim() && textos.size === 3;
  });
  return completas.length === 3 ? "listo" : "incompleto";
}
