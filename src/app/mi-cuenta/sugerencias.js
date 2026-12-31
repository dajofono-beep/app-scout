"use client";

import { useState } from "react";
import { MAX_TEXTO, paginar, TEMAS, textoTema } from "@/lib/sugerencias";
import { enviarSugerencia } from "./sugerencias-actions";

const ESTADOS = {
  nueva: { texto: "Enviada", clase: "bg-slate-100 text-slate-600" },
  leida: { texto: "Leída", clase: "bg-sky-50 text-sky-700" },
  respondida: { texto: "Respondida", clase: "bg-green-100 text-green-800" },
};

// sugerencias: [{ id, tema, texto, fecha, autor, estado, respuesta }], de la
// más nueva a la más vieja (propias y de los hermanos).
export default function Sugerencias({ sugerencias }) {
  const [tema, setTema] = useState(TEMAS[0].id);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [enviada, setEnviada] = useState(false);
  const [pedida, setPedida] = useState(1);
  const { pagina, paginas, items } = paginar(sugerencias, pedida);

  async function enviar(e) {
    e.preventDefault();
    if (enviando || !texto.trim()) return;
    setEnviando(true);
    setError(null);
    setEnviada(false);
    try {
      const r = await enviarSugerencia({ tema, texto });
      if (!r.ok) setError(r.error);
      else {
        setTexto("");
        setEnviada(true);
        setPedida(1);
      }
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={enviar} className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
        <p className="text-sm text-slate-600">
          Contanos qué mejorarías. La leen los dirigentes del Grupo y pueden responderte acá.
        </p>

        <fieldset>
          <legend className="text-sm font-semibold text-slate-600 mb-1">Sobre</legend>
          <div className="grid grid-cols-2 gap-2">
            {TEMAS.map((t) => (
              <label
                key={t.id}
                className={`cursor-pointer rounded-full border px-3 py-2 text-center text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-400 ${
                  tema === t.id ? "border-sky-600 bg-sky-600 text-white" : "border-slate-200 text-slate-600"
                }`}
              >
                <input
                  type="radio"
                  name="tema"
                  value={t.id}
                  checked={tema === t.id}
                  onChange={() => setTema(t.id)}
                  className="sr-only"
                />
                {t.texto}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <textarea
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setEnviada(false);
            }}
            maxLength={MAX_TEXTO}
            rows={4}
            aria-label="Tu sugerencia"
            placeholder="Escribí tu sugerencia..."
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm"
          />
          <p className="text-right text-xs text-slate-400">
            {texto.length}/{MAX_TEXTO}
          </p>
        </div>

        {error && <p className="text-sm text-red-500 font-semibold">{error}</p>}
        {enviada && (
          <p role="status" className="text-sm text-emerald-700 font-semibold">
            ¡Gracias! Tu sugerencia fue enviada.
          </p>
        )}

        <button
          type="submit"
          disabled={enviando || !texto.trim()}
          className="w-full bg-sky-600 text-white rounded-full py-2.5 text-sm font-bold disabled:opacity-50"
        >
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </form>

      {sugerencias.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="font-bold text-slate-800 mb-3">Sugerencias enviadas</h2>
          <ul className="space-y-3">
            {items.map((s) => (
              <li key={s.id} className="border border-slate-100 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-slate-400">
                    {[s.autor, textoTema(s.tema), s.fecha].filter(Boolean).join(" · ")}
                  </p>
                  <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${ESTADOS[s.estado].clase}`}>
                    {ESTADOS[s.estado].texto}
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap break-words">{s.texto}</p>
                {s.respuesta && (
                  <div className="mt-3 rounded-xl bg-sky-50 px-3 py-2">
                    <p className="text-xs font-bold text-sky-800">Respuesta del Grupo</p>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{s.respuesta}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {paginas > 1 && (
            <nav aria-label="Páginas" className="mt-3 flex items-center justify-between gap-2 text-sm">
              <button
                type="button"
                disabled={pagina <= 1}
                onClick={() => setPedida(pagina - 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="font-semibold text-slate-600">
                Página {pagina} de {paginas}
              </span>
              <button
                type="button"
                disabled={pagina >= paginas}
                onClick={() => setPedida(pagina + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 disabled:opacity-40"
              >
                Siguiente
              </button>
            </nav>
          )}
        </section>
      )}
    </div>
  );
}
