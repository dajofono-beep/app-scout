// Abre un PDF con el lector, que se descarga recién cuando hace falta. Cada
// documento usa su propio proceso en segundo plano.
import "./compatibilidad";

export async function abrirPdf(bytes) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.min.mjs");
  const proceso = new Worker(new URL("./trabajador-pdf.js", import.meta.url), { type: "module" });
  const fallaDelProceso = new Promise((_, rechazar) => {
    proceso.onerror = (e) => rechazar(new Error(`No se pudo iniciar el lector: ${e.message || "sin detalle"}`));
  });
  const trabajador = new pdfjs.PDFWorker({ port: proceso });
  // El lector se queda con los datos que recibe: se le pasa una copia.
  const tarea = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), worker: trabajador });

  let cerrado = false;
  async function cerrar() {
    if (cerrado) return;
    cerrado = true;
    await tarea.destroy().catch(() => {});
    trabajador.destroy();
    proceso.terminate();
  }

  try {
    const pdf = await Promise.race([tarea.promise, fallaDelProceso]);
    return { pdf, cerrar };
  } catch (error) {
    await cerrar();
    throw error;
  }
}
