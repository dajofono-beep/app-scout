// Los mails se arman interpolando texto en HTML: cualquier dato que venga de un
// formulario o de la base tiene que pasar por acá antes de insertarse, para que
// no se pueda inyectar HTML en lo que reciben los administradores.
export const escaparHtml = (texto) =>
  String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
