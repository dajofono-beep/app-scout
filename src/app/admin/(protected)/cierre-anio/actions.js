"use server";

import { revalidatePath } from "next/cache";
import { hoyArgentina } from "@/lib/avisos/hoy";
import { armarExportacion } from "@/lib/exportacion/completa";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/require-admin";

const BUCKET = "cierres";

// Devuelven { ok, error } en vez de lanzar: en producción Next.js oculta el
// mensaje de un error lanzado desde un Server Action.
export async function cerrarAnio(formData) {
  try {
    const { user } = await requireAdmin();
    const nombre = formData.get("nombre")?.toString().trim() ?? "";
    const confirmacion = formData.get("confirmacion")?.toString().trim() ?? "";
    if (!nombre || nombre.length > 40) throw new Error("Poné un nombre para el año que cerrás.");
    if (confirmacion.toUpperCase() !== `CERRAR ${nombre}`.toUpperCase()) {
      throw new Error(`Para confirmar escribí: CERRAR ${nombre}`);
    }

    const admin = createAdminClient();

    // Primero el respaldo: sin una copia completa guardada no se toca nada.
    const respaldo = await armarExportacion(admin);
    if (respaldo.faltantes > 0) {
      throw new Error(
        `No se pudieron descargar ${respaldo.faltantes} comprobante(s). No se cerró el año: probá de nuevo.`
      );
    }
    const ruta = `${Date.now()}/respaldo.zip`;
    const { error: errorSubida } = await admin.storage
      .from(BUCKET)
      .upload(ruta, respaldo.buffer, { contentType: "application/zip" });
    if (errorSubida) throw new Error("No se pudo guardar el respaldo: " + errorSubida.message);

    const { error } = await admin.rpc("cerrar_anio", {
      p_nombre: nombre,
      p_usuario: user.id,
      p_hoy: hoyArgentina(),
      p_export_ruta: ruta,
    });
    if (error) {
      await admin.storage.from(BUCKET).remove([ruta]);
      throw new Error("No se cerró el año y no se modificó nada: " + error.message);
    }
  } catch (err) {
    console.error("cierre de año:", err);
    return { ok: false, error: err.message };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deshacerCierre(formData) {
  try {
    await requireAdmin();
    if (formData.get("confirmacion")?.toString().trim().toUpperCase() !== "DESHACER") {
      throw new Error("Para confirmar escribí: DESHACER");
    }
    const { error } = await createAdminClient().rpc("revertir_cierre", {
      p_cierre: formData.get("cierre_id"),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("deshacer cierre:", err);
    return { ok: false, error: err.message };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}
