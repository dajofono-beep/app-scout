// Proceso en segundo plano del lector de PDF. El orden importa: primero las
// funciones que puedan faltar y después el lector.
import "./compatibilidad";
import "pdfjs-dist/legacy/build/pdf.worker.min.mjs";
