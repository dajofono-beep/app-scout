// Lectura de la Bitácora del lado de las familias (solo servidor). La base ya
// limita lo que puede ver cada uno (migración 040); acá además se pide solo lo
// visible, por si la cuenta fuera también de administrador.
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Con cache() cada pedido se hace una sola vez por visita, aunque lo pidan a
// la vez el marco (layout) y la pantalla: antes cada uno verificaba la sesión
// y buscaba al miembro por su cuenta.
export const clienteDeLaVisita = cache(() => createClient());

const usuarioActual = cache(async () => {
  const supabase = await clienteDeLaVisita();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

// El miembro con todo lo que necesitan el marco y el inicio: rama, foto y
// favoritos (los de este miembro, por venir anidados en su fila).
export const miembroActual = cache(async () => {
  const [supabase, user] = await Promise.all([clienteDeLaVisita(), usuarioActual()]);
  if (!user) return null;
  const { data } = await supabase
    .from("miembros")
    .select("id, nombre, apellido, activo, ramas(nombre), perfiles(foto_url), bitacora_favoritos(tarjeta_id)")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  return data;
});

const bitacoraVisible = cache(async () => {
  const supabase = await clienteDeLaVisita();
  const { data } = await supabase.from("configuracion").select("bitacora_visible").eq("id", 1).maybeSingle();
  return Boolean(data?.bitacora_visible);
});

// Exige un miembro activo y la sección encendida. Si está apagada, la
// dirección directa tampoco la abre.
export async function sesionBitacora() {
  const [supabase, miembro, visible] = await Promise.all([clienteDeLaVisita(), miembroActual(), bitacoraVisible()]);
  if (!miembro) redirect("/");
  if (!miembro.activo || !visible) redirect("/mi-cuenta");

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
