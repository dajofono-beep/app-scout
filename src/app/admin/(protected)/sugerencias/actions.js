"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { avisarRespuesta } from "@/lib/push/avisar";
import { MAX_RESPUESTA } from "@/lib/sugerencias";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/require-admin";

// Las acciones devuelven { ok, error }: Next.js esconde el mensaje de un
// `throw` desde un Server Action en producción.

// Pasa, por ejemplo, si en el mismo navegador se ingresó con una cuenta de
// familia: esa sesión reemplaza a la de administrador.
const SIN_PERMISO = {
  ok: false,
  error: "Se cerró tu sesión de administrador. Volvé a ingresar en Administración.",
};

async function esAdmin() {
  try {
    await requireAdmin();
    return true;
  } catch {
    return false;
  }
}

function refrescar() {
  // "layout": también actualiza el contador del menú.
  revalidatePath("/admin", "layout");
  revalidatePath("/mi-cuenta");
}

async function marcar(db, id) {
  const { error } = await db
    .from("sugerencias")
    .update({ leida_at: new Date().toISOString() })
    .eq("id", id)
    .is("leida_at", null);
  return error;
}

export async function marcarLeida(id) {
  if (!(await esAdmin())) return SIN_PERMISO;
  const error = await marcar(createAdminClient(), id);
  if (error) return { ok: false, error: "No se pudo marcar. Intentá de nuevo." };
  refrescar();
  return { ok: true };
}

export async function responderSugerencia(id, respuesta) {
  if (!(await esAdmin())) return SIN_PERMISO;
  const texto = String(respuesta ?? "").replaceAll("\r\n", "\n").trim();
  if (!texto) return { ok: false, error: "Escribí la respuesta." };
  if (texto.length > MAX_RESPUESTA) {
    return { ok: false, error: `La respuesta puede tener hasta ${MAX_RESPUESTA} caracteres.` };
  }

  const db = createAdminClient();
  const { data, error } = await db
    .from("sugerencias")
    .update({ respuesta: texto, respondida_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: "No se pudo guardar la respuesta. Intentá de nuevo." };
  if (!data) return { ok: false, error: "La sugerencia ya no existe." };
  // Responder también la da por leída.
  await marcar(db, id);

  after(() => avisarRespuesta(id));
  refrescar();
  return { ok: true };
}

// Borrado definitivo: desaparece también para la familia, con su respuesta.
export async function borrarSugerencia(id) {
  if (!(await esAdmin())) return SIN_PERMISO;
  const { error } = await createAdminClient().from("sugerencias").delete().eq("id", id);
  if (error) return { ok: false, error: "No se pudo borrar. Intentá de nuevo." };
  refrescar();
  return { ok: true };
}

export async function cambiarSeccion(visible) {
  if (!(await esAdmin())) return SIN_PERMISO;
  const { error } = await createAdminClient()
    .from("configuracion")
    .update({ sugerencias_visible: visible === true })
    .eq("id", 1);
  if (error) return { ok: false, error: "No se pudo cambiar. Intentá de nuevo." };
  refrescar();
  return { ok: true };
}
