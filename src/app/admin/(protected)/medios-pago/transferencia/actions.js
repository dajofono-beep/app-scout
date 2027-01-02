"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/require-admin";

// Formato de los alias bancarios: evita que un error de tipeo mande plata a
// ningún lado.
const ALIAS = /^[A-Za-z0-9.-]{6,20}$/;

// Devuelve { ok, error }: Next.js esconde el mensaje de un `throw` desde un
// Server Action en producción.
export async function guardarTransferencia(formData) {
  let supabase;
  try {
    ({ supabase } = await requireAdmin());
  } catch {
    return { ok: false, error: "Se cerró tu sesión de administrador. Volvé a ingresar en Administración." };
  }

  const alias = String(formData.get("alias") ?? "").trim() || null;
  const titular = String(formData.get("titular") ?? "").trim() || null;
  if (alias && !ALIAS.test(alias)) {
    return {
      ok: false,
      error: "El alias tiene de 6 a 20 caracteres: letras, números, puntos y guiones, sin espacios.",
    };
  }
  if (titular && titular.length > 100) {
    return { ok: false, error: "El titular puede tener hasta 100 caracteres." };
  }

  const { data, error } = await supabase
    .from("medios_pago")
    .update({ alias, titular })
    .eq("id", "transferencia")
    .select("id")
    .maybeSingle();
  if (error || !data) return { ok: false, error: "No se pudo guardar. Intentá de nuevo." };

  revalidatePath("/admin/medios-pago/transferencia");
  revalidatePath("/mi-cuenta");
  return { ok: true };
}
