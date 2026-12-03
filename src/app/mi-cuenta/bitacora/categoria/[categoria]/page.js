import { notFound } from "next/navigation";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { miPuntaje, sesionBitacora, tarjetasVisibles } from "@/lib/bitacora/familia";
import { avanceDeCategoria, estadoDeTarjeta } from "@/lib/bitacora/puntaje";
import TituloSeccion from "../../../titulo-seccion";
import { TarjetaCompacta, TarjetaGrande, Vacio } from "../../tarjetas";

export default async function CategoriaPage({ params }) {
  const { categoria: id } = await params;
  const categoria = CATEGORIAS.find((c) => c.id === id);
  if (!categoria) notFound();

  const { supabase } = await sesionBitacora();
  const [tarjetas, puntaje] = await Promise.all([tarjetasVisibles(supabase, { categoria: id }), miPuntaje(supabase)]);
  const avance = puntaje?.activa ? avanceDeCategoria(puntaje, id) : null;
  const destacadas = tarjetas.filter((t) => t.destacada);
  const resto = tarjetas.filter((t) => !t.destacada);

  return (
    <>
      <TituloSeccion icono={categoria.icono} nombre={categoria.nombre} hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      <div className="space-y-4">
        <p className="px-1 text-sm font-medium text-slate-600">{categoria.descripcion}</p>

        {avance && avance.tarjetas > 0 && (
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="flex items-baseline justify-between gap-2 text-sm font-bold">
              <span>{avance.completas} de {avance.tarjetas} {avance.tarjetas === 1 ? "desafío completo" : "desafíos completos"}</span>
              <span className="text-sky-700">{avance.puntos} de {avance.total} pts</span>
            </p>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={avance.total} aria-valuenow={avance.puntos} aria-label="Puntos de esta categoría" className="mt-2 h-2 overflow-hidden rounded-full bg-sky-100">
              <div className="h-full rounded-full bg-sky-600" style={{ width: `${Math.round((avance.puntos / avance.total) * 100)}%` }} />
            </div>
          </section>
        )}

        {tarjetas.length === 0 && (
          <Vacio titulo="Todavía no hay tarjetas en esta categoría">
            <p>Volvé a mirar en unos días.</p>
          </Vacio>
        )}
        {destacadas.length > 0 && (
          <section className="space-y-3">
            <h2 className="px-1 font-bold">Destacadas</h2>
            {destacadas.map((t) => <TarjetaGrande key={t.id} tarjeta={t} desafio={estadoDeTarjeta(puntaje, t.id)} />)}
          </section>
        )}
        {resto.length > 0 && (
          <section className="space-y-2">
            <h2 className="px-1 font-bold">{destacadas.length > 0 ? "Más tarjetas" : "Tarjetas"}</h2>
            {resto.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} desafio={estadoDeTarjeta(puntaje, t.id)} />)}
          </section>
        )}
      </div>
    </>
  );
}
