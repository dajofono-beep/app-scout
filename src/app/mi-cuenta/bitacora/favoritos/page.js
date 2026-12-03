import Link from "next/link";
import { sesionBitacora, tarjetasVisibles, idsFavoritos } from "@/lib/bitacora/familia";
import TituloSeccion from "../../titulo-seccion";
import { TarjetaCompacta, Vacio } from "../tarjetas";

export default async function FavoritosPage() {
  const { supabase, miembro } = await sesionBitacora();
  const [tarjetas, favoritos] = await Promise.all([
    tarjetasVisibles(supabase),
    idsFavoritos(supabase, miembro.id),
  ]);
  const guardadas = tarjetas.filter((t) => favoritos.has(t.id));

  return (
    <>
      <TituloSeccion icono="/Barra Lateral Familias/2D/bitacora-128.png" nombre="Mis favoritos" hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      {guardadas.length > 0 ? (
        <div className="space-y-2">
          {guardadas.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} conCategoria />)}
        </div>
      ) : (
        <Vacio titulo="Todavía no guardaste tarjetas">
          <p>Abrí una y tocá el marcador de arriba para tenerla a mano.</p>
          <Link href="/mi-cuenta/bitacora" className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
            Ir a las categorías
          </Link>
        </Vacio>
      )}
    </>
  );
}
