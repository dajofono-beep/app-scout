"use client";

import Link from "next/link";

// Recuerda si a la tarjeta se llegó desde un listado. Así la flecha de volver
// hace lo mismo que el botón Atrás del celular. Se pierde al recargar.
export const origen = { desdeListado: false };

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
