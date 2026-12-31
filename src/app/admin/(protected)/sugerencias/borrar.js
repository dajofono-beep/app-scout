"use client";

import { useState } from "react";
import { borrarSugerencia } from "./actions";

export default function Borrar({ id, de }) {
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState(null);

  async function borrar() {
    const confirmado = window.confirm(
      `¿Borrar la sugerencia de ${de}?\n\nSe elimina también para la familia, junto con la respuesta si la tiene. No se puede deshacer.`
    );
    if (!confirmado) return;
    setBorrando(true);
    setError(null);
    try {
      const r = await borrarSugerencia(id);
      if (!r.ok) setError(r.error);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setBorrando(false);
    }
  }

  return (
    <div className="mt-3 border-t border-slate-100 pt-2 text-right">
      <button
        type="button"
        disabled={borrando}
        onClick={borrar}
        className="text-xs font-bold text-red-600 hover:underline disabled:opacity-50"
      >
        {borrando ? "Borrando..." : "Borrar"}
      </button>
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
    </div>
  );
}
