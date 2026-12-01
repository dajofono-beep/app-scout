import Link from "next/link";
import { descripcionPuntaje, textoPuntaje } from "@/lib/bitacora/puntaje";
import { Insignia } from "./bitacora/insignias";

// Franja de Principal: las cuatro insignias del participante y su puntaje.
// Al tocarla abre El desafío del Libertador. "resumen" viene de
// resumenPuntaje(); si es null no se dibuja nada.
export default function FranjaInsignias({ resumen, alineacion = "centro", tamano = "h-6 w-6" }) {
  if (!resumen) return null;
  const lado = alineacion === "izquierda" ? "items-start" : "items-center";
  return (
    <Link
      href="/mi-cuenta/bitacora/puntos"
      aria-label={descripcionPuntaje(resumen)}
      className={`flex shrink-0 flex-col gap-1 rounded-lg py-1 ${lado}`}
    >
      <span className="flex gap-1" aria-hidden="true">
        {resumen.insignias.map((i) => (
          <Insignia key={i.id} insignia={i} tamano={tamano} />
        ))}
      </span>
      <span aria-hidden="true" className="whitespace-nowrap text-[11px] font-bold leading-none text-slate-600">
        {textoPuntaje(resumen)}
      </span>
    </Link>
  );
}
