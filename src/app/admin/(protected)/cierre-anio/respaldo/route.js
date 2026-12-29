import { armarExportacion } from "@/lib/exportacion/completa";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

const TANDA = 64 * 1024;

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("No autenticado", { status: 401 });

  const { data: admin } = await supabase
    .from("administradores")
    .select("auth_user_id")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (!admin) return new Response("No autorizado", { status: 403 });

  let exportacion;
  try {
    exportacion = await armarExportacion(createAdminClient());
  } catch (error) {
    console.error("Exportación completa:", error);
    return new Response("No se pudo armar el respaldo. Probá de nuevo.", { status: 500 });
  }

  // Se entrega de a tandas: Vercel limita a 4,5 MB las respuestas que van de una
  // sola vez, y los comprobantes pueden pasar ese tamaño.
  const { buffer, nombre } = exportacion;
  let posicion = 0;
  const cuerpo = new ReadableStream({
    pull(controller) {
      if (posicion >= buffer.length) return controller.close();
      controller.enqueue(new Uint8Array(buffer.subarray(posicion, posicion + TANDA)));
      posicion += TANDA;
    },
  });

  return new Response(cuerpo, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
