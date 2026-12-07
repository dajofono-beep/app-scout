"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cambiarSeccion } from "./actions";

// Enciende o apaga la sección para las familias. Encender pide confirmación.
export default function InterruptorSeccion({ visible }) {
  const router = useRouter();
  const [confirmando, setConfirmando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  async function aplicar(valor) {
    setGuardando(true);
    setError(null);
    try {
      const r = await cambiarSeccion(valor);
      if (!r.ok) setError(r.error);
      else router.refresh();
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setConfirmando(false);
      setGuardando(false);
    }
  }

  return (
    <section className="bg-white rounded-2xl shadow-sm p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-bold">
          Sección para las familias:{" "}
          <span className={visible ? "text-green-700" : "text-slate-600"}>{visible ? "encendida" : "apagada"}</span>
        </p>
        <p className="text-xs text-slate-600">
          {visible
            ? "Las familias ven la Bitácora en Mi Cuenta. Apagala si necesitás ocultarla."
            : "Las familias no ven la Bitácora. Encendela para mostrarla en Mi Cuenta."}
        </p>
        {error && <p className="text-sm font-semibold text-red-600 mt-1">{error}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2">
        {confirmando && (
          <button
            type="button"
            onClick={() => setConfirmando(false)}
            className="rounded-full border border-slate-300 text-slate-700 px-4 py-2 text-sm font-bold"
          >
            Cancelar
          </button>
        )}
        <button
          type="button"
          disabled={guardando}
          onClick={() => {
            if (visible) aplicar(false);
            else if (confirmando) aplicar(true);
            else setConfirmando(true);
          }}
          className={`rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50 ${
            confirmando ? "bg-sky-600 text-white" : "border border-sky-600 text-sky-700"
          }`}
        >
          {guardando ? "Guardando..." : visible ? "Apagar" : confirmando ? "Sí, encender" : "Encender"}
        </button>
      </div>
    </section>
  );
}
