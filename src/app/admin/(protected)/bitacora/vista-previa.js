"use client";

import { useEffect, useRef, useState } from "react";
import { dibujarPdf } from "@/lib/pdf/dibujar-pdf";
import { nombreCategoria } from "@/lib/bitacora/categorias";
import { PUNTOS_PRIMER_INTENTO, estaVacia } from "@/lib/bitacora/desafio";

// Cómo se lee el documento en el celular. "obtenerBytes" cambia solo cuando
// cambia el archivo.
function Documento({ obtenerBytes }) {
  const hojasRef = useRef(null);
  // El resultado queda atado al archivo del que salió: si cambia, vuelve a
  // figurar como "cargando".
  const [resultado, setResultado] = useState({ de: null, estado: "cargando" });
  const estado = resultado.de === obtenerBytes ? resultado.estado : "cargando";

  useEffect(() => {
    let activo = true;
    let dibujo = null;
    (async () => {
      try {
        const bytes = await obtenerBytes();
        if (!activo) return;
        dibujo = dibujarPdf({ bytes, contenedor: hojasRef.current });
        await dibujo.terminado;
        if (activo) setResultado({ de: obtenerBytes, estado: "listo" });
      } catch (error) {
        if (!activo) return;
        console.error(error);
        setResultado({ de: obtenerBytes, estado: "error" });
      }
    })();
    return () => {
      activo = false;
      dibujo?.cancelar();
    };
  }, [obtenerBytes]);

  return (
    <>
      {estado === "cargando" && <p role="status" className="p-4 text-sm text-slate-600">Abriendo el documento...</p>}
      {estado === "error" && <p className="p-4 text-sm font-semibold text-red-600">No pudimos mostrar el documento. Revisá tu conexión.</p>}
      <div ref={hojasRef} />
    </>
  );
}

const PESTANAS = [
  ["tarjeta", "Tarjeta"],
  ["documento", "Documento"],
  ["desafio", "Desafío"],
];

// La pregunta como la ve un participante. Las respuestas aparecen mezcladas
// para cada uno: acá se muestran en el orden en que se escribieron.
function Desafio({ slots, indice, alElegir }) {
  const [corregida, setCorregida] = useState(true);
  const q = slots[indice];
  const hayAlgo = slots.some((x) => !estaVacia(x));
  if (!hayAlgo) {
    return <p className="p-4 text-sm text-slate-600">Cuando escribas el desafío vas a ver acá cómo lo responde un participante.</p>;
  }
  return (
    <div className="p-3">
      <div className="mb-3 grid grid-cols-3 gap-1.5">
        {slots.map((_, i) => (
          <button key={i} type="button" onClick={() => alElegir(i)} aria-pressed={i === indice}
            className={`rounded-full py-1.5 text-sm font-bold ${i === indice ? "bg-sky-600 text-white" : "bg-white text-slate-600 shadow-sm"}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-white p-3 shadow-sm">
        <p className="flex justify-between text-xs font-semibold text-slate-500">
          <span>Pregunta {indice + 1} de 3</span>
          <span>{PUNTOS_PRIMER_INTENTO} puntos</span>
        </p>
        <h3 className="mt-1.5 font-bold leading-snug">{q.enunciado || "Sin escribir"}</h3>
        <ul className="mt-3 space-y-2">
          {q.opciones.map((texto, k) => (
            <li key={k} className={`rounded-xl border-2 px-3 py-2 text-sm font-medium ${corregida && q.correcta === k ? "border-green-500 bg-green-50" : "border-slate-200"}`}>
              {texto || <span className="text-slate-400">Respuesta {k + 1}</span>}
              {corregida && q.correcta === k && <span className="ml-1 font-bold text-green-700">✓</span>}
            </li>
          ))}
        </ul>
        {corregida && q.explicacion && (
          <p className="mt-3 rounded-xl bg-green-100 px-3 py-2 text-sm font-medium text-green-900">{q.explicacion}</p>
        )}
      </div>
      <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
        <input type="checkbox" checked={corregida} onChange={(e) => setCorregida(e.target.checked)} />
        Mostrar la corrección
      </label>
      <p className="mt-1 text-xs text-slate-500">A cada participante las respuestas le aparecen en orden aleatorio.</p>
    </div>
  );
}

export default function VistaPrevia({ pestana, alElegirPestana, campos, portada, obtenerBytes, desafio, preguntaVista, alElegirPregunta }) {
  return (
    <aside className="bg-white rounded-2xl shadow-sm p-3 lg:sticky lg:top-4">
      <p className="text-sm font-bold mb-2">Así lo van a ver las familias</p>
      <div role="tablist" className="grid grid-cols-3 gap-1 bg-slate-100 rounded-full p-1 mb-3">
        {PESTANAS.map(([id, texto]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={pestana === id}
            onClick={() => alElegirPestana(id)}
            className={`rounded-full py-1.5 text-sm font-bold ${pestana === id ? "bg-white text-sky-700 shadow-sm" : "text-slate-600"}`}
          >
            {texto}
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-[320px] h-[480px] overflow-y-auto rounded-[22px] border-[5px] border-slate-800 bg-sky-50">
        {pestana === "tarjeta" ? (
          <div className="p-3">
            <article className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="aspect-[640/370] bg-sky-100 flex items-center justify-center">
                {portada ? (
                  <img src={portada} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-semibold text-sky-800 px-4 text-center">La imagen sale de la primera página del documento</span>
                )}
              </div>
              <div className="p-3">
                <span className="inline-block text-xs font-semibold bg-sky-100 text-sky-800 rounded-full px-2.5 py-1">
                  {nombreCategoria(campos.categoria) || "Categoría"}
                </span>
                <h3 className="mt-2 font-bold leading-snug">{campos.titulo || "Título de la tarjeta"}</h3>
                <p className="mt-1 text-sm text-slate-600">{campos.descripcion || "Descripción breve"}</p>
                {campos.etiquetas.length > 0 && <p className="mt-2 text-xs text-slate-500">{campos.etiquetas.join(" · ")}</p>}
                <p className="mt-3 rounded-full bg-sky-600 text-white text-center text-sm font-bold py-2">
                  {campos.categoria === "espiritu" ? "Ver tarjeta" : "Ver consejo"}
                </p>
              </div>
            </article>
          </div>
        ) : pestana === "desafio" ? (
          <Desafio slots={desafio} indice={preguntaVista} alElegir={alElegirPregunta} />
        ) : obtenerBytes ? (
          <Documento obtenerBytes={obtenerBytes} />
        ) : (
          <p className="p-4 text-sm text-slate-600">Cuando subas el PDF vas a ver acá cómo se lee en el celular.</p>
        )}
      </div>
    </aside>
  );
}
