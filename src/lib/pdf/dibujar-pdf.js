// Dibuja un PDF página por página dentro de un contenedor.
import { abrirPdf } from "./abrir-pdf";

// Resolución de sobra para ampliar, con un tope por la memoria de los celulares.
const ANCHO_MAXIMO = 1620;

// Alto útil de la página: recorta el espacio vacío del pie para que el
// documento se lea de corrido. Se mide sobre una copia chica para gastar poca
// memoria; si el equipo no lo permite, la página queda entera.
function altoUtil(lienzo) {
  try {
    const ancho = 270;
    const alto = Math.round((lienzo.height * ancho) / lienzo.width);
    const copia = document.createElement("canvas");
    copia.width = ancho;
    copia.height = alto;
    const ctx = copia.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(lienzo, 0, 0, ancho, alto);
    const px = ctx.getImageData(0, 0, ancho, alto).data;
    copia.width = 0;
    const filaVacia = (y) => {
      for (let x = 0; x < ancho; x++) {
        const i = (y * ancho + x) * 4;
        if (Math.abs(px[i] - px[0]) + Math.abs(px[i + 1] - px[1]) + Math.abs(px[i + 2] - px[2]) > 6) {
          return false;
        }
      }
      return true;
    };
    let y = alto - 1;
    while (y > 0 && filaVacia(y)) y--;
    const margen = lienzo.width * 0.012;
    return Math.min(lienzo.height, Math.round(((y + 1) * lienzo.width) / ancho + margen));
  } catch {
    return lienzo.height;
  }
}

export function dibujarPdf({ bytes, contenedor, alAbrir, alDibujarPagina }) {
  let cancelado = false;
  let cerrar = null;
  const lienzos = [];

  const terminado = (async () => {
    const abierto = await abrirPdf(bytes);
    cerrar = abierto.cerrar;
    if (cancelado) return;
    const { pdf } = abierto;
    alAbrir?.(pdf.numPages);

    const anchoVisible = Math.min(contenedor.clientWidth || 390, 480);
    const ancho = Math.min(ANCHO_MAXIMO, Math.round(anchoVisible * Math.min(window.devicePixelRatio || 1, 3) * 1.4));

    for (let numero = 1; numero <= pdf.numPages; numero++) {
      const pagina = await pdf.getPage(numero);
      const base = pagina.getViewport({ scale: 1 });
      const vista = pagina.getViewport({ scale: ancho / base.width });
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.round(vista.width);
      lienzo.height = Math.round(vista.height);
      await pagina.render({ canvas: lienzo, viewport: vista }).promise;
      const contenido = await pagina.getTextContent();
      if (cancelado) return;

      const marco = document.createElement("div");
      marco.style.overflow = "hidden";
      marco.style.aspectRatio = `${lienzo.width} / ${altoUtil(lienzo)}`;
      lienzo.style.display = "block";
      lienzo.style.width = "100%";
      lienzo.setAttribute("role", "img");
      lienzo.setAttribute(
        "aria-label",
        `Página ${numero} de ${pdf.numPages}. ${contenido.items.map((i) => i.str).join(" ")}`,
      );
      marco.append(lienzo);
      contenedor.append(marco);
      lienzos.push(lienzo);
      alDibujarPagina?.(numero);
    }
  })().finally(() => cerrar?.());

  return {
    terminado,
    // Libera la memoria al salir; en iPhone, si no, las páginas pueden quedar
    // en blanco después de abrir varios documentos.
    cancelar() {
      cancelado = true;
      cerrar?.();
      for (const lienzo of lienzos) {
        lienzo.width = 0;
        lienzo.height = 0;
      }
      contenedor.replaceChildren();
    },
  };
}
