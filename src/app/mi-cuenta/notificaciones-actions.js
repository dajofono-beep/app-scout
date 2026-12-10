"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { enviar, pushConfigurado } from "@/lib/push/enviar";
import { endpointValido } from "@/lib/push/reglas";

// Alta y baja del dispositivo que recibe notificaciones. Queda a nombre del
// miembro que tiene la sesión iniciada en ese momento.

async function miembroActual() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("miembros").select("id").eq("auth_user_id", user.id).maybeSingle();
  return data;
}

export async function guardarSuscripcion(suscripcion) {
  const miembro = await miembroActual();
  const { endpoint, keys } = suscripcion ?? {};
  if (!miembro || !endpointValido(endpoint) || !keys?.p256dh || !keys?.auth) {
    return { ok: false };
  }

  const { error } = await createAdminClient().from("push_suscripciones").upsert(
    {
      endpoint,
      miembro_id: miembro.id,
      p256dh: String(keys.p256dh),
      auth: String(keys.auth),
      actualizado_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" }
  );
  return { ok: !error };
}

export async function borrarSuscripcion(endpoint) {
  if (!(await miembroActual()) || !endpoint) return { ok: false };
  const { error } = await createAdminClient().from("push_suscripciones").delete().eq("endpoint", endpoint);
  return { ok: !error };
}

export async function probarNotificacion(endpoint) {
  const miembro = await miembroActual();
  if (!miembro || !pushConfigurado()) return { ok: false };

  const admin = createAdminClient();
  const { data: suscripcion } = await admin
    .from("push_suscripciones")
    .select("endpoint, p256dh, auth")
    .eq("endpoint", endpoint)
    .eq("miembro_id", miembro.id)
    .maybeSingle();
  if (!suscripcion) return { ok: false };

  const { enviadas } = await enviar(admin, [
    {
      suscripcion,
      aviso: {
        titulo: "Azimut",
        cuerpo: "Las notificaciones funcionan en este dispositivo.",
        url: "/mi-cuenta",
        clave: "prueba",
      },
    },
  ]);
  return { ok: enviadas === 1 };
}
