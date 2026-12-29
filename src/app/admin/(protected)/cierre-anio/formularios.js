"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cerrarAnio, deshacerCierre } from "./actions";

const CAMPO = "w-full border border-slate-200 rounded-xl px-4 py-2.5";

function useEnvio(accion) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    const formulario = e.currentTarget;
    setError(null);
    setEnviando(true);
    try {
      const resultado = await accion(new FormData(formulario));
      if (!resultado.ok) return setError(resultado.error);
      formulario.reset();
      router.refresh();
    } catch {
      setError("No llegó la respuesta. Recargá la página para ver si se completó antes de repetir.");
    } finally {
      setEnviando(false);
    }
  }

  return { enviar, enviando, error };
}

export function FormularioCierre({ anio }) {
  const [nombre, setNombre] = useState(anio);
  const { enviar, enviando, error } = useEnvio(cerrarAnio);

  return (
    <form onSubmit={enviar} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
      <label className="block text-sm font-semibold text-slate-600">
        Año que se cierra
        <input
          name="nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          maxLength={40}
          className={`${CAMPO} mt-1 font-normal`}
        />
      </label>
      <label className="block text-sm font-semibold text-slate-600">
        Para confirmar escribí CERRAR {nombre}
        <input name="confirmacion" required autoComplete="off" className={`${CAMPO} mt-1 font-normal`} />
      </label>
      {error && <p className="text-sm text-red-500 font-semibold">{error}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="w-full bg-red-600 text-white rounded-full py-2.5 font-bold disabled:opacity-50"
      >
        {enviando ? "Guardando respaldo y archivando..." : "Cerrar el año"}
      </button>
    </form>
  );
}

export function FormularioDeshacer({ cierreId }) {
  const { enviar, enviando, error } = useEnvio(deshacerCierre);

  return (
    <form onSubmit={enviar} className="flex flex-wrap items-center gap-2 mt-3">
      <input type="hidden" name="cierre_id" value={cierreId} />
      <input
        name="confirmacion"
        required
        autoComplete="off"
        placeholder="Escribí DESHACER"
        aria-label="Escribí DESHACER para confirmar"
        className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={enviando}
        className="border border-slate-300 rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50"
      >
        {enviando ? "Restaurando..." : "Deshacer el cierre"}
      </button>
      {error && <p className="w-full text-sm text-red-500 font-semibold">{error}</p>}
    </form>
  );
}
