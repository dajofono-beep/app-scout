"use client";

import { useRouter } from "next/navigation";
import TituloSeccion from "../../../../titulo-seccion";
import { volverALaTarjeta } from "../../../enlace-tarjeta";

// Título del desafío. La flecha vuelve a la tarjeta retrocediendo una pantalla
// (ver enlace-tarjeta.js), igual que el botón Atrás del celular.
export default function TituloDesafio({ idTarjeta }) {
  const router = useRouter();
  return (
    <TituloSeccion
      icono="/Barra Lateral Familias/2D/desafio-128.png"
      nombre="Desafío del Libertador"
      onVolver={() => volverALaTarjeta(router, idTarjeta)}
      etiquetaVolver="Volver a la tarjeta"
    />
  );
}
