import Link from "next/link";
import { nombreCategoria } from "@/lib/bitacora/categorias";
import { miPuntaje, sesionBitacora, tarjetasVisibles } from "@/lib/bitacora/familia";
import { estadoDeTarjeta } from "@/lib/bitacora/puntaje";
import { ES_ID } from "@/lib/bitacora/reglas";
import TituloSeccion from "../../../titulo-seccion";
import { TarjetaCompacta, Vacio } from "../../tarjetas";
import { EnlaceDesafio } from "../../enlace-tarjeta";
import Visor from "./visor";

function NoDisponible() {
  return (
    <>
      <TituloSeccion icono="/Barra Lateral Familias/2D/bitacora-128.png" nombre="Bitácora de SanMa" hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      <Vacio titulo="Esta tarjeta ya no está disponible">
        <p>Puede que la hayamos retirado para actualizarla.</p>
        <Link href="/mi-cuenta/bitacora" className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
          Ver las categorías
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

  const [deLaSeccion, { data: favorito }, puntaje] = await Promise.all([
    tarjetasVisibles(supabase, { categoria: tarjeta.categoria }),
    supabase.from("bitacora_favoritos").select("tarjeta_id").eq("miembro_id", miembro.id).eq("tarjeta_id", id).maybeSingle(),
    miPuntaje(supabase),
  ]);
  const desafio = estadoDeTarjeta(puntaje, id);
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
      {desafio && (
        <section className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold">
            <img src="/Barra Lateral Familias/2D/desafio-128.png" alt="" className="h-8 w-8 shrink-0 object-contain" />
            Desafío del Libertador
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-600">
            {desafio.completa
              ? "Completaste este desafío: 30 de 30 pts."
              : desafio.puntos > 0
                ? `Llevás ${desafio.puntos} de 30 pts. Seguí donde lo dejaste.`
                : "Respondé 3 preguntas sobre esta tarjeta y sumá hasta 30 puntos."}
          </p>
          <EnlaceDesafio
            id={id}
            className="mt-3 block w-full rounded-full bg-sky-600 px-5 py-2.5 text-center text-sm font-bold text-white"
          >
            {desafio.completa ? "Repasar el desafío" : desafio.empezada ? "Seguir el desafío" : "Hacer el desafío"}
          </EnlaceDesafio>
        </section>
      )}
      {otras.length > 0 && (
        <section className="mt-5 space-y-2">
          <h2 className="px-1 font-bold">En esta categoría</h2>
          {otras.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} />)}
        </section>
      )}
    </>
  );
}
