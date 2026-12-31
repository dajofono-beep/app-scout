"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { notificarSugerenciaAAdmins } from "@/lib/email/notificar-sugerencia";
import { MAX_POR_DIA, MAX_TEXTO, TEMAS } from "@/lib/sugerencias";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const SIN_SESION = { ok: false, error: "Tu sesión venció. Volvé a ingresar." };
const NO_SE_PUDO = { ok: false, error: "No se pudo enviar. Intentá de nuevo." };

// Devuelve { ok, error } en vez de tirar una excepción: Next.js esconde el
// mensaje de un `throw` desde un Server Action en producción.
export async function enviarSugerencia({ tema, texto }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return SIN_SESION;

  const limpio = String(texto ?? "").replaceAll("\r\n", "\n").trim();
  if (!TEMAS.some((t) => t.id === tema)) return { ok: false, error: "Elegí un tema." };
  if (!limpio) return { ok: false, error: "Escribí tu sugerencia." };
  if (limpio.length > MAX_TEXTO) {
    return { ok: false, error: `El texto puede tener hasta ${MAX_TEXTO} caracteres.` };
  }

  // Guardar va por el servidor (la sesión solo puede leer): quién la envía sale
  // de la sesión, nunca del formulario.
  const admin = createAdminClient();
  const [{ data: miembro }, { data: config }] = await Promise.all([
    admin.from("miembros").select("id").eq("auth_user_id", user.id).maybeSingle(),
    admin.from("configuracion").select("sugerencias_visible").eq("id", 1).maybeSingle(),
  ]);
  if (!miembro) return SIN_SESION;
  if (!config?.sugerencias_visible) {
    return { ok: false, error: "La sección no está disponible en este momento." };
  }

  const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: errorConteo } = await admin
    .from("sugerencias")
    .select("id", { count: "exact", head: true })
    .eq("miembro_id", miembro.id)
    .gte("created_at", desde);
  if (errorConteo) return NO_SE_PUDO;
  if (count >= MAX_POR_DIA) {
    return {
      ok: false,
      error: `Ya enviaste ${MAX_POR_DIA} sugerencias en el último día. Probá de nuevo más tarde.`,
    };
  }

  const { data: nueva, error } = await admin
    .from("sugerencias")
    .insert({ miembro_id: miembro.id, tema, texto: limpio })
    .select("id")
    .single();
  if (error) return NO_SE_PUDO;

  // El correo sale después de responder, para no demorar a quien envía.
  after(() => notificarSugerenciaAAdmins(nueva.id));
  revalidatePath("/mi-cuenta");
  return { ok: true };
}
