import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PDF, ES_ID } from "@/lib/bitacora/reglas";

// Entrega el PDF de una tarjeta. La fila se busca con la sesión de quien lo
// pide: la base solo la muestra si es un miembro activo, la sección está
// encendida y la tarjeta está visible. Recién después se firma un enlace de 60
// segundos, y el archivo va directo desde Supabase.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!ES_ID.test(id)) return new Response("No encontrado", { status: 404 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Iniciá sesión para ver este archivo", { status: 401 });

  const { data: tarjeta } = await supabase
    .from("bitacora_tarjetas")
    .select("pdf_ruta")
    .eq("id", id)
    .eq("visible", true)
    .maybeSingle();
  if (!tarjeta) return new Response("No encontrado", { status: 404 });

  const { data, error } = await createAdminClient().storage.from(BUCKET_PDF).createSignedUrl(tarjeta.pdf_ruta, 60);
  if (error) return new Response("No se pudo abrir el archivo", { status: 500 });

  return Response.redirect(data.signedUrl, 307);
}
