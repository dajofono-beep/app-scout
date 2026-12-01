// Lee un PDF en el navegador del administrador: comprueba que sirva, revisa
// que cumpla la plantilla, arma la portada y sugiere título y categoría.
import { abrirPdf } from "./abrir-pdf";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import {
  AVISO_BYTES_PDF, MAX_BYTES_PDF, MAX_PAGINAS, MAX_TEXTO_BUSQUEDA, MAX_TITULO,
  PAGINAS_RECOMENDADAS, formatoPeso,
} from "@/lib/bitacora/reglas";

// Tamaño de la portada: la proporción de la imagen principal de la plantilla.
export const ANCHO_PORTADA = 640;
export const ALTO_PORTADA = 370;

export const sinAcentos = (t) => t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

// Un error con un mensaje que se le puede mostrar tal cual a quien carga.
export class DocumentoNoValido extends Error {}

// Safari no sabe guardar WebP: en ese caso devuelve PNG y se usa JPG.
async function lienzoAImagen(lienzo) {
  const aBlob = (tipo) => new Promise((r) => lienzo.toBlob(r, tipo, 0.85));
  const webp = await aBlob("image/webp");
  if (webp?.type === "image/webp") return webp;
  return aBlob("image/jpeg");
}

function lienzoPortada() {
  const lienzo = document.createElement("canvas");
  lienzo.width = ANCHO_PORTADA;
  lienzo.height = ALTO_PORTADA;
  return lienzo;
}

// Portada a partir de la página 1. En un documento vertical con la plantilla,
// se recorta el lugar de la imagen principal (sin sus esquinas redondeadas).
async function portadaDePagina(pagina, vertical) {
  const base = pagina.getViewport({ scale: 1 });
  const vista = pagina.getViewport({ scale: 1080 / base.width });
  const hoja = document.createElement("canvas");
  hoja.width = Math.round(vista.width);
  hoja.height = Math.round(vista.height);
  await pagina.render({ canvas: hoja, viewport: vista }).promise;

  const [x, y, ancho] = vertical ? [87, 87, 906] : [0, 0, 1080];
  const corte = lienzoPortada();
  const alto = (ancho * ALTO_PORTADA) / ANCHO_PORTADA;
  corte.getContext("2d").drawImage(hoja, x, y, ancho, alto, 0, 0, ANCHO_PORTADA, ALTO_PORTADA);
  hoja.width = 0;
  return lienzoAImagen(corte);
}

// Portada elegida a mano: se recorta al centro para que no se deforme.
export async function portadaDeImagen(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    const escala = Math.max(ANCHO_PORTADA / imagen.naturalWidth, ALTO_PORTADA / imagen.naturalHeight);
    const ancho = ANCHO_PORTADA / escala;
    const alto = ALTO_PORTADA / escala;
    const corte = lienzoPortada();
    const ctx = corte.getContext("2d");
    ctx.fillStyle = "#f0f9ff"; // Por si la imagen tiene transparencia y se guarda en JPG.
    ctx.fillRect(0, 0, ANCHO_PORTADA, ALTO_PORTADA);
    ctx.drawImage(
      imagen,
      (imagen.naturalWidth - ancho) / 2, (imagen.naturalHeight - alto) / 2, ancho, alto,
      0, 0, ANCHO_PORTADA, ALTO_PORTADA,
    );
    return await lienzoAImagen(corte);
  } catch {
    throw new DocumentoNoValido("No pudimos leer esa imagen. Probá con un JPG o PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function abrir(bytes) {
  try {
    return await abrirPdf(bytes);
  } catch (error) {
    if (error?.name === "PasswordException") {
      throw new DocumentoNoValido("El PDF tiene contraseña. Exportalo sin contraseña y volvé a subirlo.");
    }
    console.error(error);
    throw new DocumentoNoValido("No pudimos leer el archivo. Probá exportarlo de nuevo.");
  }
}

// Solo la portada, para un documento que ya está cargado.
export async function portadaDeDocumento(bytes) {
  const { pdf, cerrar } = await abrir(bytes);
  try {
    const pagina = await pdf.getPage(1);
    const base = pagina.getViewport({ scale: 1 });
    const relacion = base.height / base.width;
    return await portadaDePagina(pagina, relacion > 1.7 && relacion < 1.86);
  } finally {
    await cerrar();
  }
}

export async function revisarPdf(archivo) {
  if (archivo.size > MAX_BYTES_PDF) {
    throw new DocumentoNoValido(`“${archivo.name}” pesa ${formatoPeso(archivo.size)}. El máximo es 10 MB.`);
  }
  const bytes = await archivo.arrayBuffer();
  if (new TextDecoder().decode(new Uint8Array(bytes, 0, Math.min(5, bytes.byteLength))) !== "%PDF-") {
    throw new DocumentoNoValido(`“${archivo.name}” no es un PDF.`);
  }

  const { pdf, cerrar } = await abrir(bytes);
  try {
    if (pdf.numPages > MAX_PAGINAS) {
      throw new DocumentoNoValido(`El documento tiene ${pdf.numPages} páginas. El máximo es ${MAX_PAGINAS}.`);
    }
    // El tamaño de cada texto se lleva a una página de 1080 de ancho, como la plantilla.
    const paginas = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const pagina = await pdf.getPage(n);
      const base = pagina.getViewport({ scale: 1 });
      const items = (await pagina.getTextContent()).items
        .filter((i) => i.str.trim())
        .map((i) => ({ texto: i.str, px: (Math.hypot(i.transform[2], i.transform[3]) * 1080) / base.width }));
      paginas.push({ relacion: base.height / base.width, items });
    }

    const items = paginas.flatMap((p) => p.items);
    const texto = items.map((i) => i.texto).join(" ").replace(/\s+/g, " ").trim();
    const letras = items.reduce((a, i) => a + i.texto.length, 0);
    const chicas = items.filter((i) => i.px < 35.5).reduce((a, i) => a + i.texto.length, 0);
    const vertical = paginas.every((p) => p.relacion > 1.7 && p.relacion < 1.86);
    const hayTexto = letras > 40;
    const legible = hayTexto && chicas / letras <= 0.06;
    const corto = pdf.numPages <= PAGINAS_RECOMENDADAS;
    const liviano = archivo.size <= AVISO_BYTES_PDF;
    const cuantas = `${pdf.numPages} ${pdf.numPages === 1 ? "página" : "páginas"}`;

    const controles = [
      { ok: vertical, texto: vertical ? "Formato vertical para celular (1080 × 1920)." : "No tiene el formato de celular (1080 × 1920). Si es A4 u horizontal, habrá que hacer zoom para leerlo." },
      { ok: legible, texto: !hayTexto ? "No pudimos revisar el tamaño de la letra." : legible ? "El tamaño de la letra es cómodo para leer en el celular." : "Tiene bastante letra de menos de 38 px: en el celular va a costar leerla." },
      { ok: hayTexto, texto: hayTexto ? "El texto se puede leer: el buscador encontrará palabras de adentro." : "Parece una imagen o un escaneo: el buscador solo usará título, descripción y etiquetas." },
      { ok: corto, texto: corto ? `Extensión adecuada (${cuantas}).` : `Tiene ${cuantas}. Se recomienda no pasar de ${PAGINAS_RECOMENDADAS}.` },
      { ok: liviano, texto: liviano ? `Liviano (${formatoPeso(archivo.size)}).` : `Pesa ${formatoPeso(archivo.size)}: conviene que no pase de 1 MB para cuidar los datos del celular y la transferencia mensual.` },
    ];

    // El título es el texto más grande de la página 1.
    const primera = paginas[0].items;
    const mayor = Math.max(0, ...primera.map((i) => i.px));
    const titulo = mayor >= 50
      ? primera.filter((i) => i.px > mayor - 3).map((i) => i.texto.trim()).join(" ").replace(/\s+/g, " ").slice(0, MAX_TITULO)
      : "";
    const textoPrimera = sinAcentos(primera.map((i) => i.texto).join(" ").replace(/\s+/g, " "));
    const categoria = CATEGORIAS.find((c) => textoPrimera.includes(sinAcentos(c.nombre)))?.id ?? "";

    return {
      nombre: archivo.name,
      tamano: archivo.size,
      bytes,
      paginas: pdf.numPages,
      texto: texto.slice(0, MAX_TEXTO_BUSQUEDA),
      textoPrimera,
      controles,
      titulo,
      categoria,
      portada: await portadaDePagina(await pdf.getPage(1), vertical),
    };
  } finally {
    await cerrar();
  }
}
