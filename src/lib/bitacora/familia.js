// Lectura de la Bitácora del lado de las familias (solo servidor). La base ya
// limita lo que puede ver cada uno (migración 040); acá además se pide solo lo
// visible, por si la cuenta fuera también de administrador.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Exige un miembro activo y la sección encendida. Si está apagada, la
// dirección directa tampoco la abre.
export async function sesionBitacora() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [{ data: miembro }, { data: config }] = await Promise.all([
    supabase.from("miembros").select("id, activo").eq("auth_user_id", user.id).maybeSingle(),
    supabase.from("configuracion").select("bitacora_visible").eq("id", 1).maybeSingle(),
  ]);
  if (!miembro) redirect("/");
  if (!miembro.activo || !config?.bitacora_visible) redirect("/mi-cuenta");

  return { supabase, miembro };
}

const CAMPOS = "id, categoria, titulo, descripcion, etiquetas, destacada, portada_ruta";

// Destacadas primero y, en cada grupo, las más nuevas.
export async function tarjetasVisibles(supabase, { conTexto = false, categoria = null } = {}) {
  let consulta = supabase
    .from("bitacora_tarjetas")
    .select(conTexto ? `${CAMPOS}, texto_busqueda` : CAMPOS)
    .eq("visible", true)
    .order("destacada", { ascending: false })
    .order("created_at", { ascending: false });
  if (categoria) consulta = consulta.eq("categoria", categoria);
  const { data, error } = await consulta;
  if (error) throw new Error("No pudimos cargar la Bitácora. Probá de nuevo.");
  return data;
}

export async function idsFavoritos(supabase, miembroId) {
  const { data } = await supabase.from("bitacora_favoritos").select("tarjeta_id").eq("miembro_id", miembroId);
  return new Set((data ?? []).map((f) => f.tarjeta_id));
}

// Puntaje propio. Si la consulta falla, se devuelve null y las pantallas
// siguen funcionando sin esa parte.
export async function miPuntaje(supabase) {
  const { data, error } = await supabase.rpc("bitacora_mi_puntaje");
  return error ? null : data;
}

export async function miRegistro(supabase) {
  const { data, error } = await supabase.rpc("bitacora_mi_registro");
  return error ? [] : data;
}
