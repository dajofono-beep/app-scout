import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { VISTAS, armarRanking, recortarRanking } from "@/lib/bitacora/ranking";
import TablaRanking from "./tabla";

// La base entrega de a 1000 filas como máximo: se pide hasta traer todo.
async function leerTodo(consulta) {
  const filas = [];
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await consulta().range(desde, desde + 999);
    if (error) throw new Error(error.message);
    filas.push(...data);
    if (data.length < 1000) return filas;
  }
}

export default async function RankingPage({ searchParams }) {
  const { ver } = await searchParams;
  const vista = VISTAS.find((v) => v.id === ver) ?? VISTAS[0];
  const supabase = await createClient();

  let ranking = null;
  let error = null;
  try {
    const [miembros, resultados, premios] = await Promise.all([
      leerTodo(() => supabase.from("miembros").select("id, nombre, apellido, ramas(nombre)").eq("activo", true).order("id")),
      leerTodo(() => supabase.from("bitacora_resultados").select("miembro_id, puntos").order("miembro_id").order("pregunta_id")),
      leerTodo(() => supabase.from("bitacora_premios").select("miembro_id, categoria").order("miembro_id").order("categoria")),
    ]);
    ranking = armarRanking(
      miembros.map((m) => ({ id: m.id, nombre: `${m.apellido}, ${m.nombre}`, rama: m.ramas?.nombre ?? "" })),
      resultados,
      premios,
    );
  } catch (e) {
    error = e.message;
  }

  const conPuntos = ranking?.filter((f) => f.puntos > 0).length ?? 0;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/bitacora" className="text-sm text-sky-600 font-semibold">
        ← Bitácora de SanMa
      </Link>
      <h1 className="text-2xl font-bold mt-2 mb-2">Ranking del desafío del Libertador</h1>
      {ranking && (
        <p className="text-sm text-slate-700 mb-4">
          {conPuntos} de {ranking.length} miembros activos sumaron puntos
        </p>
      )}

      <nav aria-label="Cuántos miembros mostrar" className="flex flex-wrap gap-2 mb-4">
        {VISTAS.map((v) => (
          <Link
            key={v.id}
            href={`/admin/bitacora/ranking?ver=${v.id}`}
            replace
            aria-current={v.id === vista.id ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              v.id === vista.id ? "bg-sky-600 text-white" : "bg-white text-slate-700 shadow-sm"
            }`}
          >
            {v.texto}
          </Link>
        ))}
      </nav>

      {error ? (
        <p className="bg-white rounded-2xl shadow-sm p-4 text-sm font-semibold text-red-600">
          No se pudo armar el ranking: {error}
        </p>
      ) : (
        <TablaRanking filas={recortarRanking(ranking, vista.limite)} categorias={CATEGORIAS} />
      )}
    </div>
  );
}
