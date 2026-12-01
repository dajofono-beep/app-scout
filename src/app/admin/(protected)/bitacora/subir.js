// Sube el documento y la portada directo a Supabase con los permisos de un
// solo uso que da el servidor. Si algo falla, borra lo que haya llegado.
import { createClient } from "@/lib/supabase/client";
import { BUCKET_PDF, BUCKET_PORTADAS } from "@/lib/bitacora/reglas";
import { descartarSubida, prepararSubida } from "./actions";

export async function subirArchivos({ pdf, portada }) {
  if (!pdf && !portada) return { pdf: null, portada: null };

  const permisos = await prepararSubida({
    conPdf: Boolean(pdf),
    extensionPortada: portada ? (portada.type === "image/webp" ? "webp" : "jpg") : null,
  });
  if (!permisos.ok) throw new Error(permisos.error);

  const rutas = { pdf: permisos.pdf?.ruta ?? null, portada: permisos.portada?.ruta ?? null };
  const storage = createClient().storage;
  try {
    for (const [bucket, permiso, archivo, nombre] of [
      [BUCKET_PDF, permisos.pdf, pdf, "el documento"],
      [BUCKET_PORTADAS, permisos.portada, portada, "la imagen de la tarjeta"],
    ]) {
      if (!permiso) continue;
      const { error } = await storage.from(bucket).uploadToSignedUrl(permiso.ruta, permiso.token, archivo);
      if (error) throw new Error(`No se pudo subir ${nombre}: ${error.message}`);
    }
  } catch (error) {
    await descartarSubida(rutas);
    throw error;
  }
  return rutas;
}
