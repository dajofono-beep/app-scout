"use client";

import { useRouter } from "next/navigation";
import TituloSeccion from "../../titulo-seccion";
import { volverDePuntos } from "../enlace-tarjeta";

// Título de la pantalla de puntos. La flecha vuelve a la pantalla de la que se
// vino (Principal, la Bitácora o un desafío), igual que el botón Atrás.
export default function TituloPuntos() {
  const router = useRouter();
  return (
    <TituloSeccion
      icono="/Barra Lateral Familias/2D/desafio-128.png"
      nombre="El desafío del Libertador"
      onVolver={() => volverDePuntos(router)}
      etiquetaVolver="Volver"
    />
  );
}
