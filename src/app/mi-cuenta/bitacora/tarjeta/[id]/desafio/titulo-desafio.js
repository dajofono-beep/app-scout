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
      icono="/Brujula.png"
      nombre="Desafío"
      onVolver={() => volverALaTarjeta(router, idTarjeta)}
      etiquetaVolver="Volver a la tarjeta"
    />
  );
}
