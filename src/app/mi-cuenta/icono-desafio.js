"use client";

import Link from "next/link";
import { descripcionPuntaje } from "@/lib/bitacora/puntaje";
import { marcarEntradaAPuntos } from "./bitacora/enlace-tarjeta";

// Ícono de El desafío del Libertador junto a la foto de perfil (barra superior
// del celular y barra lateral del escritorio). Lleva en una esquina los puntos
// obtenidos y, al tocarlo, abre la pantalla de puntos. "resumen" viene de
// resumenPuntaje(); si es null no se dibuja nada.
export default function IconoDesafio({ resumen, className = "h-10 w-10" }) {
  if (!resumen) return null;
  return (
    <Link
      href="/mi-cuenta/bitacora/puntos"
      aria-label={descripcionPuntaje(resumen)}
      onClick={marcarEntradaAPuntos}
      className={`relative block shrink-0 ${className}`}
    >
      <img src="/Barra Lateral Familias/Desafio.png" alt="" className="h-full w-full object-contain" />
      <span
        aria-hidden="true"
        className="absolute -bottom-1 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sky-700 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
      >
        {resumen.puntos}
      </span>
    </Link>
  );
}
