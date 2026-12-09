// Service Worker de Azimut: solo recibe y abre notificaciones. A propósito no
// guarda pantallas ni datos en caché, para que nunca se vea información vieja.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let aviso = {};
  try {
    aviso = event.data?.json() ?? {};
  } catch {
    // Sin datos legibles se muestra un aviso genérico.
  }

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(aviso.titulo || "Azimut", {
        body: aviso.cuerpo || "",
        icon: "/icon-192.png",
        badge: "/icono-aviso.png",
        tag: aviso.clave,
        data: { url: aviso.url || "/mi-cuenta" },
      }),
      // Si la app está abierta, que actualice sus indicadores.
      self.clients
        .matchAll({ type: "window" })
        .then((abiertas) => abiertas.forEach((c) => c.postMessage({ tipo: "azimut-novedad" }))),
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/mi-cuenta", self.location.origin).href;

  event.waitUntil(
    (async () => {
      const abiertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // No se reutiliza una ventana de Administración.
      const app = abiertas.find((c) => !new URL(c.url).pathname.startsWith("/admin"));
      if (!app) return self.clients.openWindow(url);
      try {
        await app.focus();
        await app.navigate(url);
      } catch {
        await self.clients.openWindow(url);
      }
    })()
  );
});
