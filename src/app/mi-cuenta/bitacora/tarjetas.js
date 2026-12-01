// Las dos formas de mostrar una tarjeta: grande (destacadas) y compacta.
import { nombreCategoria } from "@/lib/bitacora/categorias";
import { PREGUNTAS_POR_TARJETA, PUNTOS_POR_PREGUNTA } from "@/lib/bitacora/puntaje";
import EnlaceTarjeta from "./enlace-tarjeta";

const TOTAL = PREGUNTAS_POR_TARJETA * PUNTOS_POR_PREGUNTA;

// Etiqueta del desafío de una tarjeta. "desafio" viene de estadoDeTarjeta():
// null si la tarjeta no tiene desafío.
function EtiquetaDesafio({ desafio }) {
  if (!desafio) return null;
  const texto = desafio.completa
    ? "✓ Desafío completo"
    : desafio.puntos > 0
      ? `★ Llevás ${desafio.puntos} de ${TOTAL} pts`
      : `★ ${TOTAL} puntos para sumar`;
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
        desafio.completa ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
      }`}
    >
      {texto}
    </span>
  );
}

export const urlPortada = (t) =>
  t.portada_ruta ? `/mi-cuenta/bitacora/portada/${t.id}?v=${t.portada_ruta}` : null;

const textoBoton = (t) => (t.categoria === "espiritu" ? "Ver tarjeta" : "Ver consejo");

function Chip({ children }) {
  return (
    <span className="inline-block rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">{children}</span>
  );
}

export function TarjetaGrande({ tarjeta, desafio = null }) {
  const portada = urlPortada(tarjeta);
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <EnlaceTarjeta id={tarjeta.id} className="block">
        <div className="aspect-[640/370] bg-sky-100">
          {portada && <img src={portada} alt="" loading="lazy" className="h-full w-full object-cover" />}
        </div>
        <div className="p-4">
          <div className="flex flex-wrap gap-1.5">
            <Chip>{nombreCategoria(tarjeta.categoria)}</Chip>
            <EtiquetaDesafio desafio={desafio} />
          </div>
          <h3 className="mt-2 text-[17px] font-bold leading-snug">{tarjeta.titulo}</h3>
          <p className="mt-1 text-sm font-medium text-slate-600">{tarjeta.descripcion}</p>
          <span className="mt-3 inline-block rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
            {textoBoton(tarjeta)}
          </span>
        </div>
      </EnlaceTarjeta>
    </article>
  );
}

export function TarjetaCompacta({ tarjeta, conCategoria = false, desafio = null }) {
  const portada = urlPortada(tarjeta);
  return (
    <EnlaceTarjeta id={tarjeta.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
      <div className="h-[56px] w-[96px] shrink-0 overflow-hidden rounded-xl bg-sky-100">
        {portada && <img src={portada} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        {conCategoria && <Chip>{nombreCategoria(tarjeta.categoria)}</Chip>}
        <h3 className="text-sm font-bold leading-snug">{tarjeta.titulo}</h3>
        {!conCategoria && <p className="line-clamp-2 text-xs font-medium text-slate-600">{tarjeta.descripcion}</p>}
        {desafio && <div className="mt-1"><EtiquetaDesafio desafio={desafio} /></div>}
      </div>
      <span aria-hidden="true" className="shrink-0 pr-1 text-xl text-sky-600">›</span>
    </EnlaceTarjeta>
  );
}

export function Vacio({ titulo, children }) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
      <img src="/Brujula.png" alt="" className="mx-auto h-14 w-14 object-contain" />
      <p className="mt-2 font-bold">{titulo}</p>
      <div className="mt-1 text-sm font-medium text-slate-600">{children}</div>
    </div>
  );
}
