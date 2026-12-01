import { notFound } from "next/navigation";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { sesionBitacora, tarjetasVisibles } from "@/lib/bitacora/familia";
import TituloSeccion from "../../../titulo-seccion";
import { TarjetaCompacta, TarjetaGrande, Vacio } from "../../tarjetas";

export default async function CategoriaPage({ params }) {
  const { categoria: id } = await params;
  const categoria = CATEGORIAS.find((c) => c.id === id);
  if (!categoria) notFound();

  const { supabase } = await sesionBitacora();
  const tarjetas = await tarjetasVisibles(supabase, { categoria: id });
  const destacadas = tarjetas.filter((t) => t.destacada);
  const resto = tarjetas.filter((t) => !t.destacada);

  return (
    <>
      <TituloSeccion icono={categoria.icono} nombre={categoria.nombre} hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      <div className="space-y-4">
        <p className="px-1 text-sm font-medium text-slate-600">{categoria.descripcion}</p>

        {tarjetas.length === 0 && (
          <Vacio titulo="Todavía no hay tarjetas en esta sección">
            <p>Volvé a mirar en unos días.</p>
          </Vacio>
        )}
        {destacadas.length > 0 && (
          <section className="space-y-3">
            <h2 className="px-1 font-bold">Destacadas</h2>
            {destacadas.map((t) => <TarjetaGrande key={t.id} tarjeta={t} />)}
          </section>
        )}
        {resto.length > 0 && (
          <section className="space-y-2">
            <h2 className="px-1 font-bold">{destacadas.length > 0 ? "Más tarjetas" : "Tarjetas"}</h2>
            {resto.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} />)}
          </section>
        )}
      </div>
    </>
  );
}
