/** @type {import('next').NextConfig} */
const nextConfig = {
  // El Service Worker de las notificaciones no se guarda en caché, así los
  // teléfonos toman enseguida cualquier cambio.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Por defecto Next.js limita los server actions a 1MB; las fotos
      // de la cámara del celular suelen superarlo (se comprimen antes de
      // subirse, pero esto queda como margen de seguridad).
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
