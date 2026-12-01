import { sesionBitacora, tarjetasVisibles, idsFavoritos } from "@/lib/bitacora/familia";
import TituloSeccion from "../titulo-seccion";
import Inicio from "./inicio";

export const metadata = { title: "Bitácora de SanMa" };

export default async function BitacoraPage() {
  const { supabase, miembro } = await sesionBitacora();
  const [tarjetas, favoritos] = await Promise.all([
    tarjetasVisibles(supabase, { conTexto: true }),
    idsFavoritos(supabase, miembro.id),
  ]);

  return (
    <>
      <TituloSeccion icono="/Brujula.png" nombre="Bitácora de SanMa" hrefVolver="/mi-cuenta" />
      <Inicio tarjetas={tarjetas} cantidadFavoritos={tarjetas.filter((t) => favoritos.has(t.id)).length} />
    </>
  );
}
