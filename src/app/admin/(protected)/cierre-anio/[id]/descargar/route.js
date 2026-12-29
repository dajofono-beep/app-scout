import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request, { params }) {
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

  const { id } = await params;
  const db = createAdminClient();
  const { data: cierre } = await db
    .from("cierres")
    .select("nombre, export_ruta")
    .eq("id", id)
    .maybeSingle();
  if (!cierre?.export_ruta) return new Response("No hay respaldo para este cierre", { status: 404 });

  // Enlace temporal: el archivo tiene datos personales.
  const { data, error } = await db.storage
    .from("cierres")
    .createSignedUrl(cierre.export_ruta, 60, {
      download: `Azimut - cierre ${cierre.nombre.replace(/[\\/:*?"<>|]/g, "")}.zip`,
    });
  if (error) return new Response("No se pudo generar la descarga", { status: 500 });

  return Response.redirect(data.signedUrl, 302);
}
