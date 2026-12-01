"use client";

import Link from "next/link";

export default function ErrorBitacora({ retry, reset }) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
      <img src="/Brujula.png" alt="" className="mx-auto h-14 w-14 object-contain" />
      <p className="mt-2 font-bold">No pudimos cargar la Bitácora</p>
      <p className="mt-1 text-sm font-medium text-slate-600">Revisá tu conexión y probá de nuevo.</p>
      <button
        type="button"
        onClick={() => (retry ?? reset)()}
        className="mt-3 rounded-full bg-sky-600 px-6 py-2.5 text-sm font-bold text-white"
      >
        Reintentar
      </button>
      <Link href="/mi-cuenta" className="mt-2 block py-1 text-sm font-semibold text-sky-700 underline">
        Volver a Mi Cuenta
      </Link>
    </div>
  );
}
