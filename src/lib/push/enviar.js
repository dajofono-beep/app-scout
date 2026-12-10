import { sendNotification } from "web-push";

// Envío de notificaciones (solo servidor).

export function pushConfigurado() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

const TANDA = 25;

// envios: [{ suscripcion: { endpoint, p256dh, auth }, aviso }]. Las
// suscripciones que el navegador ya dio de baja se borran. Devuelve cuántas se
// aceptaron, los errores (código o mensaje) y cuántas se dieron de baja.
export async function enviar(admin, envios) {
  const opciones = {
    vapidDetails: {
      subject: "https://app.azimut-scout.ar",
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    },
    // Si el teléfono está apagado, el aviso espera hasta 24 horas.
    TTL: 24 * 60 * 60,
    urgency: "high",
    timeout: 10_000,
  };
  const vencidas = [];
  let enviadas = 0;
  const errores = [];

  for (let i = 0; i < envios.length; i += TANDA) {
    await Promise.all(
      envios.slice(i, i + TANDA).map(async ({ suscripcion, aviso }) => {
        const { endpoint, p256dh, auth } = suscripcion;
        try {
          await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(aviso), opciones);
          enviadas++;
        } catch (err) {
          if (err.statusCode === 404 || err.statusCode === 410) vencidas.push(endpoint);
          else {
            errores.push(err.statusCode ?? err.message);
            console.error("No se pudo enviar una notificación:", err.statusCode ?? err.message);
          }
        }
      })
    );
  }

  if (vencidas.length > 0) {
    await admin.from("push_suscripciones").delete().in("endpoint", vencidas);
  }
  return { enviadas, errores, vencidas: vencidas.length };
}
