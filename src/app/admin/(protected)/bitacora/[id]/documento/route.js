import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PDF, ES_ID } from "@/lib/bitacora/reglas";

// Entrega el PDF de una tarjeta a un administrador, también si está oculta.
// Las rutas no heredan el control del layout, así que se comprueba acá, y
// recién después se firma un enlace de 60 segundos (el depósito es privado).
export async function GET(_request, { params }) {
  const { id } = await params;
  let supabase;
  try {
    ({ supabase } = await requireAdmin());
  } catch {
    return new Response("Iniciá sesión como administrador para ver este archivo", { status: 401 });
  }
  if (!ES_ID.test(id)) return new Response("No encontrado", { status: 404 });

  const { data: tarjeta } = await supabase
    .from("bitacora_tarjetas")
    .select("pdf_ruta")
    .eq("id", id)
    .maybeSingle();
  if (!tarjeta) return new Response("No encontrado", { status: 404 });

  const { data, error } = await createAdminClient().storage.from(BUCKET_PDF).createSignedUrl(tarjeta.pdf_ruta, 60);
  if (error) return new Response("No se pudo abrir el archivo", { status: 500 });

  return Response.redirect(data.signedUrl, 307);
}
