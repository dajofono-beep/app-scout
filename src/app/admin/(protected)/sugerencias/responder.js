"use client";

import { useState } from "react";
import { MAX_RESPUESTA } from "@/lib/sugerencias";
import { marcarLeida, responderSugerencia } from "./actions";

export default function Responder({ id, respuesta, leida }) {
  const [editando, setEditando] = useState(!respuesta);
  const [texto, setTexto] = useState(respuesta ?? "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function ejecutar(accion, alTerminar) {
    setGuardando(true);
    setError(null);
    try {
      const r = await accion();
      if (!r.ok) setError(r.error);
      else alTerminar?.();
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setGuardando(false);
    }
  }

  if (!editando) {
    return (
      <div className="mt-3 rounded-xl bg-sky-50 px-3 py-2">
        <p className="text-xs font-bold text-sky-800">Respuesta</p>
        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{respuesta}</p>
        <button
          type="button"
          onClick={() => {
            setTexto(respuesta);
            setEditando(true);
          }}
          className="mt-1 text-xs font-bold text-sky-700 underline"
        >
          Editar respuesta
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        ejecutar(() => responderSugerencia(id, texto), () => setEditando(false));
      }}
      className="mt-3 space-y-2"
    >
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={MAX_RESPUESTA}
        rows={2}
        aria-label="Respuesta"
        placeholder="Escribí una respuesta breve..."
        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="mr-auto text-xs text-slate-400">
          {texto.length}/{MAX_RESPUESTA}
        </span>
        {respuesta && (
          <button
            type="button"
            onClick={() => setEditando(false)}
            className="rounded-full border border-slate-300 text-slate-700 px-4 py-2 text-sm font-bold"
          >
            Cancelar
          </button>
        )}
        {!leida && (
          <button
            type="button"
            disabled={guardando}
            onClick={() => ejecutar(() => marcarLeida(id))}
            className="rounded-full border border-sky-600 text-sky-700 px-4 py-2 text-sm font-bold disabled:opacity-50"
          >
            Marcar como leída
          </button>
        )}
        <button
          type="submit"
          disabled={guardando || !texto.trim()}
          className="rounded-full bg-sky-600 text-white px-4 py-2 text-sm font-bold disabled:opacity-50"
        >
          {guardando ? "Guardando..." : respuesta ? "Guardar" : "Responder"}
        </button>
      </div>
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
    </form>
  );
}
