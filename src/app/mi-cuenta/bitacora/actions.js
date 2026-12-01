"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ES_ID } from "@/lib/bitacora/reglas";

// Guarda o quita un favorito. Quién es el miembro sale de la sesión, nunca de
// un dato que mande el celular; la base vuelve a controlarlo.
export async function cambiarFavorito(tarjetaId, guardar) {
  if (typeof tarjetaId !== "string" || !ES_ID.test(tarjetaId)) return { ok: false, error: "Tarjeta no válida" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Volvé a ingresar para guardar favoritos." };

  const { data: miembro } = await supabase.from("miembros").select("id").eq("auth_user_id", user.id).maybeSingle();
  if (!miembro) return { ok: false, error: "No encontramos tu cuenta." };

  const { error } = guardar
    ? await supabase.from("bitacora_favoritos").insert({ miembro_id: miembro.id, tarjeta_id: tarjetaId })
    : await supabase.from("bitacora_favoritos").delete().eq("miembro_id", miembro.id).eq("tarjeta_id", tarjetaId);

  // 23505: ya estaba guardada (doble toque).
  if (error && error.code !== "23505") return { ok: false, error: "No pudimos guardar el cambio. Probá de nuevo." };

  revalidatePath("/mi-cuenta/bitacora", "layout");
  return { ok: true };
}

// Responde una pregunta de un desafío. La base comprueba la respuesta, calcula
// los puntos y guarda el intento en una sola operación; repetir el mismo envío
// el mismo día no suma dos veces. Quién responde sale de la sesión.
export async function responderPregunta(preguntaId, opcionId) {
  if (typeof preguntaId !== "string" || !ES_ID.test(preguntaId) || typeof opcionId !== "string" || !ES_ID.test(opcionId)) {
    return { ok: false, error: "Respuesta no válida" };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("bitacora_responder", { p_pregunta: preguntaId, p_opcion: opcionId });
  if (error || !data?.estado) return { ok: false, error: "No pudimos guardar tu respuesta. Probá de nuevo." };

  revalidatePath("/mi-cuenta/bitacora", "layout");
  return { ok: true, ...data };
}
