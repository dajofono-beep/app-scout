"use client";

import { useLinkStatus } from "next/link";

// Señal inmediata en el ítem del menú que se tocó, hasta que aparece la
// pantalla (el esqueleto de carga llega recién cuando responde el servidor).
// Va dentro de un <Link>. Con "sobreIcono" tapa el ícono del ítem (sirve
// también con la barra minimizada); sin eso, se ubica a la derecha del texto.
const GIRO = "animate-spin rounded-full border-2 border-sky-600 border-t-transparent motion-reduce:animate-none";

export default function IndicadorEnlace({ sobreIcono = false }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return sobreIcono ? (
    <span role="status" aria-label="Abriendo" className="absolute inset-0 flex items-center justify-center rounded-lg bg-white">
      <span className={`h-4 w-4 ${GIRO}`} />
    </span>
  ) : (
    <span role="status" aria-label="Abriendo" className={`ml-auto h-4 w-4 shrink-0 ${GIRO}`} />
  );
}
