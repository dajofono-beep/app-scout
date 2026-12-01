import Link from "next/link";
import { nombreCategoria } from "@/lib/bitacora/categorias";
import { sesionBitacora } from "@/lib/bitacora/familia";
import { ES_ID } from "@/lib/bitacora/reglas";
import TituloSeccion from "../../../../titulo-seccion";
import { Vacio } from "../../../tarjetas";
import Desafio from "./desafio";

export const metadata = { title: "Desafío · Bitácora de SanMa" };

function NoDisponible({ idTarjeta }) {
  return (
    <>
      <TituloSeccion icono="/Brujula.png" nombre="Desafío" hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
      <Vacio titulo="Este desafío no está disponible">
        <p>Puede que lo estemos actualizando. Probá de nuevo más tarde.</p>
        <Link
          href={idTarjeta ? `/mi-cuenta/bitacora/tarjeta/${idTarjeta}` : "/mi-cuenta/bitacora"}
          className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white"
        >
          {idTarjeta ? "Volver a la tarjeta" : "Ver las secciones"}
        </Link>
      </Vacio>
    </>
  );
}

export default async function DesafioPage({ params }) {
  const { id } = await params;
  const { supabase } = await sesionBitacora();
  if (!ES_ID.test(id)) return <NoDisponible />;

  const [{ data: tarjeta }, { data: desafio, error }] = await Promise.all([
    supabase.from("bitacora_tarjetas").select("id, categoria, titulo").eq("id", id).eq("visible", true).maybeSingle(),
    supabase.rpc("bitacora_desafio", { p_tarjeta: id }),
  ]);
  if (!tarjeta || error || desafio?.estado !== "ok" || !desafio.preguntas?.length) {
    return <NoDisponible idTarjeta={tarjeta?.id} />;
  }

  return (
    <>
      <TituloSeccion
        icono="/Brujula.png"
        nombre="Desafío"
        hrefVolver={`/mi-cuenta/bitacora/tarjeta/${tarjeta.id}`}
        etiquetaVolver="Volver a la tarjeta"
      />
      <Desafio
        key={tarjeta.id}
        tarjeta={{ id: tarjeta.id, titulo: tarjeta.titulo, categoria: tarjeta.categoria, nombreCategoria: nombreCategoria(tarjeta.categoria) }}
        preguntasIniciales={desafio.preguntas}
      />
    </>
  );
}
