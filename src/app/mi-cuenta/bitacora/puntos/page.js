import Link from "next/link";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { miPuntaje, miRegistro, sesionBitacora } from "@/lib/bitacora/familia";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import TituloSeccion from "../../titulo-seccion";
import { Vacio } from "../tarjetas";
import { Insignia } from "../insignias";

export const metadata = { title: "El desafío del Libertador · Bitácora de SanMa" };

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fecha = (iso) => {
  const [, m, d] = iso.split("-").map(Number);
  return { dia: d, mes: MESES[m - 1] };
};

export default async function PuntosPage() {
  const { supabase } = await sesionBitacora();
  const [datos, registro] = await Promise.all([miPuntaje(supabase), miRegistro(supabase)]);
  const resumen = resumenPuntaje(datos);

  const titulo = (
    <TituloSeccion icono="/Barra Lateral Familias/2D/desafio-128.png" nombre="El desafío del Libertador" hrefVolver="/mi-cuenta/bitacora" etiquetaVolver="Volver a la Bitácora" />
  );

  if (!resumen) {
    return (
      <>
        {titulo}
        <Vacio titulo="Todavía no hay desafíos">
          <p>Cuando haya tarjetas con desafío, vas a poder sumar puntos y ganar insignias.</p>
          <Link href="/mi-cuenta/bitacora" className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
            Ver las secciones
          </Link>
        </Vacio>
      </>
    );
  }

  const porcentaje = resumen.total > 0 ? Math.min(100, Math.round((resumen.puntos / resumen.total) * 100)) : 0;

  return (
    <>
      {titulo}
      <div className="space-y-5">
        <section
          className="rounded-2xl bg-sky-700 p-5 text-white shadow-sm"
          style={{ backgroundImage: "url('/TarjetaSaldo.png')", backgroundSize: "cover", backgroundPosition: "center" }}
          aria-labelledby="puntaje-titulo"
        >
          <h1 id="puntaje-titulo" className="sr-only">Tu puntaje</h1>
          <p className="flex items-baseline gap-2">
            <span className="text-5xl font-bold">{resumen.puntos}</span>
            <span className="text-lg font-bold">de {resumen.total} puntos</span>
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={resumen.total}
            aria-valuenow={resumen.puntos}
            aria-label="Puntos sumados"
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25"
          >
            <div className="h-full rounded-full bg-amber-300" style={{ width: `${porcentaje}%` }} />
          </div>
          {!resumen.respondio && <p className="mt-3 text-sm font-semibold text-white/90">Respondé un desafío para empezar a sumar.</p>}
        </section>

        <section>
          <h2 className="mb-2 px-1 font-bold">Insignias</h2>
          <ul className="grid grid-cols-2 gap-3">
            {resumen.insignias.map((i) => (
              <li
                key={i.id}
                className={`flex flex-col items-center rounded-2xl p-3.5 text-center shadow-sm ${
                  i.obtenida ? "border-2 border-amber-300 bg-amber-50" : "bg-white"
                }`}
              >
                <Insignia insignia={i} tamano="h-16 w-16" />
                <span className="mt-2 text-[14px] font-bold leading-tight">{i.nombre}</span>
                <span className="mt-1 text-xs font-bold text-slate-600">
                  {i.obtenida ? "¡Lograda!" : i.tarjetas === 0 ? "Sin desafíos todavía" : `${i.completas} de ${i.tarjetas}`}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-2 px-1 font-bold">Registro</h2>
          {registro.length === 0 ? (
            <p className="rounded-2xl bg-white p-4 text-sm font-medium text-slate-600 shadow-sm">Acá van a aparecer los puntos que sumes.</p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-2xl bg-white px-4 shadow-sm">
              {registro.map((r) => {
                const f = fecha(r.dia);
                return (
                  <li key={`${r.tarjeta_id}-${r.dia}`} className="flex items-center gap-3 py-3">
                    <span className="w-9 shrink-0 text-center text-xs font-bold leading-tight text-slate-500">
                      {f.dia}<br />{f.mes}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-bold leading-snug">{r.titulo}</span>
                    <span className="shrink-0 font-bold text-emerald-700">+{r.puntos}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-2 px-1 font-bold">Cómo se suman puntos</h2>
          <ul className="list-disc space-y-1.5 rounded-2xl bg-white py-4 pl-9 pr-4 text-sm font-medium leading-relaxed text-slate-700 shadow-sm">
            <li>Cada tarjeta con desafío tiene 3 preguntas.</li>
            <li>Acertar en el primer intento suma 10 puntos; en un reintento, 5.</li>
            <li>Si te equivocás, volvés a intentarlo desde el día siguiente. Nunca se restan puntos.</li>
            <li>Un desafío queda completo al acertar sus 3 preguntas, aunque sea en un reintento.</li>
            <li>La insignia de una sección se gana al completar todos sus desafíos, y se conserva aunque después se sumen tarjetas nuevas.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
