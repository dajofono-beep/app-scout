// A dónde vuelve la familia desde Mercado Pago, tanto si paga como si cancela:
// a la misma dirección donde empezó el pago, porque la sesión solo vale ahí.

// Direcciones públicas de la app. Una que no esté acá (la PC de desarrollo,
// por ejemplo) usa la dirección principal.
const DIRECCIONES = ["app.azimut-scout.ar", "azimut-kappa.vercel.app"];

export function urlsDeRegreso(host, principal) {
  const base = DIRECCIONES.includes(host) ? `https://${host}` : principal;
  return {
    success: `${base}/pago?estado=aprobado`,
    pending: `${base}/pago?estado=pendiente`,
    failure: `${base}/pago?estado=rechazado`,
  };
}
