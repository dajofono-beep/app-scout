"use client";

import Link from "next/link";

// Recuerda si a la tarjeta se llegó desde un listado. Así la flecha de volver
// hace lo mismo que el botón Atrás del celular. Se pierde al recargar.
// "desafioDesde" guarda de qué tarjeta se abrió el desafío tocando su botón:
// en ese caso volver es retroceder una pantalla, no abrir la tarjeta de nuevo
// (si se abriera de nuevo, el historial quedaría tarjeta → desafío → tarjeta
// y la flecha de la tarjeta llevaría otra vez al desafío, en un círculo).
export const origen = { desdeListado: false, desafioDesde: null };

// Vuelve del desafío a su tarjeta sin sumar una entrada nueva al historial.
export function volverALaTarjeta(router, idTarjeta) {
  if (origen.desafioDesde === idTarjeta) {
    origen.desafioDesde = null;
    router.back();
  } else {
    // Se llegó por otro camino (recarga o enlace directo): se reemplaza el
    // desafío por la tarjeta para que el historial no la repita.
    router.replace(`/mi-cuenta/bitacora/tarjeta/${idTarjeta}`);
  }
}

export function EnlaceDesafio({ id, className, children }) {
  return (
    <Link
      href={`/mi-cuenta/bitacora/tarjeta/${id}/desafio`}
      className={className}
      onClick={() => {
        origen.desafioDesde = id;
      }}
    >
      {children}
    </Link>
  );
}

export default function EnlaceTarjeta({ id, className, children }) {
  return (
    <Link
      href={`/mi-cuenta/bitacora/tarjeta/${id}`}
      className={className}
      onClick={() => {
        origen.desdeListado = true;
      }}
    >
      {children}
    </Link>
  );
}
