// Cada celular guarda los documentos que ya abrió y los vuelve a pedir solo si
// cambió la versión: gasta menos datos y menos transferencia mensual. Antes de
// llegar acá, el servidor ya comprobó que la tarjeta se puede ver.
const DEPOSITO = "azimut-bitacora-documentos-v1";

const esPdf = (bytes) =>
  bytes.byteLength > 5 && new TextDecoder().decode(new Uint8Array(bytes, 0, 5)) === "%PDF-";

export async function obtenerDocumento({ id, version }) {
  const prefijo = `/__bitacora/${id}/`;
  const clave = `${prefijo}${version}.pdf`;

  // Si el navegador no permite guardar (modo privado, por ejemplo), se
  // descarga siempre.
  let deposito = null;
  try {
    deposito = await caches.open(DEPOSITO);
    const guardado = await deposito.match(clave);
    if (guardado) {
      const bytes = await guardado.arrayBuffer();
      if (esPdf(bytes)) return { bytes, delCelular: true };
    }
  } catch {
    deposito = null;
  }

  const respuesta = await fetch(`/mi-cuenta/bitacora/tarjeta/${id}/documento`);
  if (!respuesta.ok) throw new Error(`La descarga respondió ${respuesta.status}`);
  const bytes = await respuesta.arrayBuffer();
  if (!esPdf(bytes)) throw new Error("Lo que llegó no es el documento");

  if (deposito) {
    try {
      await deposito.put(clave, new Response(bytes.slice(0), { headers: { "Content-Type": "application/pdf" } }));
      for (const pedido of await deposito.keys()) {
        const ruta = new URL(pedido.url).pathname;
        if (ruta.startsWith(prefijo) && ruta !== clave) await deposito.delete(pedido);
      }
    } catch {
      // Sin espacio o sin permiso: se sigue sin guardar.
    }
  }
  return { bytes, delCelular: false };
}
