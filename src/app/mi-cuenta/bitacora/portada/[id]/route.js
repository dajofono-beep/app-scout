import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PORTADAS, ES_ID } from "@/lib/bitacora/reglas";

// Imagen de una tarjeta. La fila se busca con la sesión de quien la pide, así
// que la base decide si puede verla. La dirección incluye ?v= con el nombre del
// archivo: si cambia la imagen, cambia la dirección, y por eso el celular la
// puede guardar sin volver a pedirla.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!ES_ID.test(id)) return new Response("No encontrado", { status: 404 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Iniciá sesión para ver esta imagen", { status: 401 });

  const { data: tarjeta } = await supabase
    .from("bitacora_tarjetas")
    .select("portada_ruta")
    .eq("id", id)
    .eq("visible", true)
    .maybeSingle();
  if (!tarjeta?.portada_ruta) return new Response("No encontrado", { status: 404 });

  const { data, error } = await createAdminClient().storage.from(BUCKET_PORTADAS).download(tarjeta.portada_ruta);
  if (error) return new Response("No se pudo abrir la imagen", { status: 500 });

  return new Response(await data.arrayBuffer(), {
    headers: {
      "Content-Type": tarjeta.portada_ruta.endsWith(".jpg") ? "image/jpeg" : "image/webp",
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
