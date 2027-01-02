"use client";

import { useState } from "react";
import { guardarTransferencia } from "./actions";

export default function TransferenciaConfigForm({ config }) {
  const [alias, setAlias] = useState(config.alias ?? "");
  const [titular, setTitular] = useState(config.titular ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [guardado, setGuardado] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setGuardado(false);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      const r = await guardarTransferencia(formData);
      if (r.ok) setGuardado(true);
      else setError(r.error);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
      <label className="block">
        <span className="block text-sm font-semibold text-slate-600 mb-1">Alias</span>
        <input
          name="alias"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          maxLength={20}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Ej. grupo.scout.cuotas"
          className="w-full border border-slate-200 rounded-xl px-4 py-2.5"
        />
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-slate-600 mb-1">Titular de la cuenta</span>
        <input
          name="titular"
          value={titular}
          onChange={(e) => setTitular(e.target.value)}
          maxLength={100}
          placeholder="Nombre y apellido, como figura en el banco"
          className="w-full border border-slate-200 rounded-xl px-4 py-2.5"
        />
      </label>

      <p className="text-xs text-slate-500">
        Revisá bien el alias antes de guardar. Si dejás los dos campos vacíos, las familias no ven
        ningún dato.
      </p>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-sky-600 text-white rounded-full py-2.5 font-bold disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Guardar"}
      </button>

      {error && <p className="text-sm text-red-500 font-semibold">{error}</p>}
      {guardado && <p className="text-sm text-emerald-700 font-semibold">Guardado.</p>}
    </form>
  );
}
