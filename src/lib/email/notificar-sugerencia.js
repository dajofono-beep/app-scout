import nodemailer from "nodemailer";
import { createAdminClient } from "@/lib/supabase/admin";
import { textoTema } from "@/lib/sugerencias";
import { escaparHtml } from "./escapar-html";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://app.azimut-scout.ar";

// Avisa por mail a los administradores que tienen activado el aviso cuando
// llega una sugerencia. Usa la cuenta de correo de los avisos de pagos. A
// propósito no incluye el texto: puede ser delicado o de un menor, y un mail se
// reenvía fácil. Nunca falla hacia afuera: la sugerencia ya quedó guardada.
export async function notificarSugerenciaAAdmins(sugerenciaId) {
  try {
    const admin = createAdminClient();

    const { data: config } = await admin
      .from("notificaciones_pagos_config")
      .select("email, app_password")
      .eq("id", 1)
      .maybeSingle();
    if (!config?.email || !config.app_password) return;

    const { data: administradores } = await admin
      .from("administradores")
      .select("auth_user_id")
      .eq("recibe_avisos_sugerencias", true);
    if (!administradores?.length) return;

    const emails = (
      await Promise.all(
        administradores.map(async (a) => {
          const { data } = await admin.auth.admin.getUserById(a.auth_user_id);
          return data?.user?.email ?? null;
        })
      )
    ).filter(Boolean);
    if (emails.length === 0) return;

    const { data: sugerencia } = await admin
      .from("sugerencias")
      .select("tema, miembros(nombre, apellido)")
      .eq("id", sugerenciaId)
      .maybeSingle();
    if (!sugerencia) return;

    const quien = `${sugerencia.miembros?.apellido}, ${sugerencia.miembros?.nombre}`;
    const tema = textoTema(sugerencia.tema);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: config.email, pass: config.app_password },
    });

    await transporter.sendMail({
      from: `Azimut <${config.email}>`,
      to: emails.join(", "),
      subject: `Nueva sugerencia sobre ${tema.toLowerCase()}`,
      html: `
        <p>Llegó una sugerencia nueva a Azimut.</p>
        <p><strong>De:</strong> ${escaparHtml(quien)}</p>
        <p><strong>Tema:</strong> ${escaparHtml(tema)}</p>
        <p><a href="${SITE_URL}/admin/sugerencias">Leerla en Azimut →</a></p>
      `,
    });
  } catch (err) {
    console.error("notificarSugerenciaAAdmins:", err.message);
  }
}
