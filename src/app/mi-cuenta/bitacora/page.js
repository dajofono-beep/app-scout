import { sesionBitacora, tarjetasVisibles, idsFavoritos, miPuntaje } from "@/lib/bitacora/familia";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import TituloSeccion from "../titulo-seccion";
import Inicio from "./inicio";

export const metadata = { title: "Bitácora de SanMa" };

export default async function BitacoraPage() {
  const { supabase, miembro } = await sesionBitacora();
  const [tarjetas, favoritos, puntaje] = await Promise.all([
    tarjetasVisibles(supabase, { conTexto: true }),
    idsFavoritos(supabase, miembro.id),
    miPuntaje(supabase),
  ]);

  return (
    <>
      <TituloSeccion icono="/Barra Lateral Familias/2D/bitacora-128.png" nombre="Bitácora de SanMa" hrefVolver="/mi-cuenta" />
      <Inicio
        tarjetas={tarjetas}
        cantidadFavoritos={tarjetas.filter((t) => favoritos.has(t.id)).length}
        resumen={resumenPuntaje(puntaje)}
      />
    </>
  );
}
