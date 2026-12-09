import { clienteDeLaVisita, sesionBitacora, tarjetasVisibles, miPuntaje } from "@/lib/bitacora/familia";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import TituloSeccion from "../titulo-seccion";
import Inicio from "./inicio";

export const metadata = { title: "Bitácora de SanMa" };

export default async function BitacoraPage() {
  // Las tarjetas y el puntaje no dependen de saber quién es el miembro: se
  // piden a la vez que la sesión. La base igual solo entrega lo permitido.
  const supabase = await clienteDeLaVisita();
  const [{ miembro }, tarjetas, puntaje] = await Promise.all([
    sesionBitacora(),
    tarjetasVisibles(supabase, { conTexto: true }),
    miPuntaje(supabase),
  ]);
  const favoritos = new Set(miembro.bitacora_favoritos.map((f) => f.tarjeta_id));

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
