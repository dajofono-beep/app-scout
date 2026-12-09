// Notificaciones en el navegador (solo cliente).
import { borrarSuscripcion, guardarSuscripcion } from "@/app/mi-cuenta/notificaciones-actions";

// "ios-instalar": en iPhone/iPad solo funcionan con la app agregada a la
// pantalla de inicio. "no-soportado": el navegador no las tiene.
export function soporte() {
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const instalada =
    window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (ios && !instalada) return "ios-instalar";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return "no-soportado";
  }
  return "ok";
}

async function suscripcionActual() {
  if (!("serviceWorker" in navigator)) return null;
  const registro = await navigator.serviceWorker.getRegistration();
  return (await registro?.pushManager?.getSubscription()) ?? null;
}

// Estado de este dispositivo. De paso, si ya estaba activado, lo deja a
// nombre de quien tiene la sesión ahora.
export async function estadoNotificaciones() {
  const posible = soporte();
  if (posible !== "ok") return posible;
  if (Notification.permission === "denied") return "bloqueado";
  const actual = await suscripcionActual();
  if (!actual || Notification.permission !== "granted") return "desactivadas";
  const { ok } = await guardarSuscripcion(actual.toJSON());
  return ok ? "activadas" : "desactivadas";
}

function claveEnBytes(base64url) {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(window.atob(base64), (c) => c.charCodeAt(0));
}

// Llamar directamente desde un toque: el permiso se pide solo así.
export async function activarNotificaciones(clavePublica) {
  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") return permiso === "denied" ? "bloqueado" : "desactivadas";

  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const registro = await navigator.serviceWorker.ready;
  const opciones = { userVisibleOnly: true, applicationServerKey: claveEnBytes(clavePublica) };
  let suscripcion;
  try {
    suscripcion = await registro.pushManager.subscribe(opciones);
  } catch {
    // Quedó una suscripción hecha con otra clave: se reemplaza.
    await (await registro.pushManager.getSubscription())?.unsubscribe();
    suscripcion = await registro.pushManager.subscribe(opciones);
  }

  const { ok } = await guardarSuscripcion(suscripcion.toJSON());
  if (!ok) {
    await suscripcion.unsubscribe();
    throw new Error("No se pudo registrar el dispositivo");
  }
  return "activadas";
}

export async function desactivarNotificaciones() {
  const actual = await suscripcionActual();
  if (!actual) return "desactivadas";
  await borrarSuscripcion(actual.endpoint);
  await actual.unsubscribe();
  return "desactivadas";
}

export async function endpointActual() {
  return (await suscripcionActual())?.endpoint ?? null;
}

// Al cerrar sesión este dispositivo deja de recibir. El permiso queda, así que
// al volver a ingresar se retoma solo. Nunca demora ni frena la salida.
export async function soltarDispositivo() {
  try {
    await Promise.race([
      (async () => {
        const actual = await suscripcionActual();
        if (actual) await borrarSuscripcion(actual.endpoint);
      })(),
      new Promise((listo) => setTimeout(listo, 3000)),
    ]);
  } catch {
    // La sesión se cierra igual.
  }
}
