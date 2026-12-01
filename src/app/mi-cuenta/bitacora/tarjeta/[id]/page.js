import Link from "next/link";
import { nombreCategoria } from "@/lib/bitacora/categorias";
import { sesionBitacora, tarjetasVisibles } from "@/lib/bitacora/familia";
import { ES_ID } from "@/lib/bitacora/reglas";
import TituloSeccion from "../../../titulo-seccion";
import { TarjetaCompacta, Vacio } from "../../tarjetas";
import Visor from "./visor";

function NoDisponible() {
  return (
    <>
      <TituloSeccion icono="/Brujula.png" nombre="Bitácora de SanMa" hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      <Vacio titulo="Esta tarjeta ya no está disponible">
        <p>Puede que la hayamos retirado para actualizarla.</p>
        <Link href="/mi-cuenta/bitacora" className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
          Ver las secciones
        </Link>
      </Vacio>
    </>
  );
}

export default async function TarjetaPage({ params }) {
  const { id } = await params;
  const { supabase, miembro } = await sesionBitacora();
  if (!ES_ID.test(id)) return <NoDisponible />;

  const { data: tarjeta } = await supabase
    .from("bitacora_tarjetas")
    .select("id, categoria, titulo, pdf_version, pdf_bytes, compartible")
    .eq("id", id)
    .eq("visible", true)
    .maybeSingle();
  if (!tarjeta) return <NoDisponible />;

  const [deLaSeccion, { data: favorito }] = await Promise.all([
    tarjetasVisibles(supabase, { categoria: tarjeta.categoria }),
    supabase.from("bitacora_favoritos").select("tarjeta_id").eq("miembro_id", miembro.id).eq("tarjeta_id", id).maybeSingle(),
  ]);
  const otras = deLaSeccion.filter((t) => t.id !== id).slice(0, 2);

  return (
    <>
      <Visor
        key={tarjeta.id}
        tarjeta={{
          id: tarjeta.id,
          titulo: tarjeta.titulo,
          categoria: tarjeta.categoria,
          nombreCategoria: nombreCategoria(tarjeta.categoria),
          version: tarjeta.pdf_version,
          bytes: tarjeta.pdf_bytes,
          compartible: tarjeta.compartible,
        }}
        favoritaInicial={Boolean(favorito)}
      />
      {otras.length > 0 && (
        <section className="mt-5 space-y-2">
          <h2 className="px-1 font-bold">En esta sección</h2>
          {otras.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} />)}
        </section>
      )}
    </>
  );
}
