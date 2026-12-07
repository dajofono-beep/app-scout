"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { buscarTarjetas } from "@/lib/bitacora/buscar";
import { TarjetaCompacta, Vacio } from "./tarjetas";
import { marcarEntradaAPuntos } from "./enlace-tarjeta";
import { Insignia } from "./insignias";

// Inicio: el buscador, las cuatro categorías y los favoritos. Las tarjetas se
// ven recién al entrar a una categoría (o al buscar).
export default function Inicio({ tarjetas, cantidadFavoritos, resumen = null }) {
  // La búsqueda queda en la dirección: al volver de una tarjeta, sigue ahí.
  const parametros = useSearchParams();
  const [consulta, setConsulta] = useState(parametros.get("q") ?? "");

  function buscar(valor) {
    setConsulta(valor);
    const url = new URL(window.location.href);
    if (valor.trim()) url.searchParams.set("q", valor);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  const buscando = consulta.trim() !== "";
  const resultados = buscando ? buscarTarjetas(tarjetas, consulta) : [];

  return (
    <div className="space-y-3">
      <section className="rounded-2xl bg-white p-3.5 shadow-sm">
        <h2 className="text-lg font-bold leading-tight text-slate-800">Buscador</h2>
        <div className="mt-2 flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-4 focus-within:border-sky-400 focus-within:bg-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sky-600" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.8-3.8" />
          </svg>
          <input
            type="search"
            value={consulta}
            onChange={(e) => buscar(e.target.value)}
            placeholder="Buscá: nudo, mochila, lluvia…"
            aria-label="Buscar en la bitácora"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2 text-base font-medium outline-none"
          />
        </div>
      </section>

      {buscando ? (
        <section className="space-y-2">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="font-bold">Resultados</h2>
            <p role="status" className="text-xs font-semibold text-slate-500">
              {resultados.length} {resultados.length === 1 ? "tarjeta" : "tarjetas"}
            </p>
          </div>
          {resultados.length > 0 ? (
            resultados.map((t) => <TarjetaCompacta key={t.id} tarjeta={t} conCategoria />)
          ) : (
            <Vacio titulo="No encontramos nada">
              <p>Probá con otra palabra, por ejemplo “nudo”, “mochila” o “lluvia”.</p>
              <button type="button" onClick={() => buscar("")} className="mt-3 rounded-full bg-sky-600 px-5 py-2 text-sm font-bold text-white">
                Volver a las categorías
              </button>
            </Vacio>
          )}
        </section>
      ) : (
        <>
          {tarjetas.length === 0 && (
            <Vacio titulo="Todavía no hay tarjetas">
              <p>Muy pronto vas a encontrar acá consejos para campamentos y caminatas.</p>
            </Vacio>
          )}
          <section>
            <h2 className="mb-2 px-1 font-bold">Categorías</h2>
            <ul className="grid grid-cols-2 gap-3">
              {CATEGORIAS.map((c) => {
                const cuantas = tarjetas.filter((t) => t.categoria === c.id).length;
                const completas = resumen?.insignias.find((i) => i.id === c.id)?.completas ?? 0;
                return (
                  <li key={c.id}>
                    <Link href={`/mi-cuenta/bitacora/categoria/${c.id}`} className="flex h-full flex-col gap-1 rounded-2xl bg-white p-2.5 shadow-sm">
                      <span className="flex items-center gap-2">
                        <img src={c.icono} alt="" className="h-10 w-10 shrink-0" />
                        <span className="min-w-0 text-sm font-bold leading-tight">{c.nombre}</span>
                      </span>
                      <span className="text-xs font-semibold leading-snug text-slate-500">{c.corto}</span>
                      <span className="mt-auto text-xs font-bold text-sky-700">
                        {cuantas} {cuantas === 1 ? "tarjeta" : "tarjetas"}
                        {resumen && completas > 0 && ` · ${completas} ${completas === 1 ? "completada" : "completadas"}`}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
          <Link href="/mi-cuenta/bitacora/favoritos" className="flex items-center gap-3 rounded-full bg-white px-5 py-2.5 shadow-sm">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-600" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3.5h12v17l-6-4.2-6 4.2z" />
            </svg>
            <span className="flex-1 text-sm font-bold">Mis favoritos</span>
            <span className="text-sm font-bold text-slate-500">{cantidadFavoritos}</span>
          </Link>
          {resumen && (
            <Link
              href="/mi-cuenta/bitacora/puntos"
              onClick={marcarEntradaAPuntos}
              className="block rounded-2xl bg-sky-700 p-3.5 text-white shadow-sm"
              style={{ backgroundImage: "url('/TarjetaSaldo.png')", backgroundSize: "cover", backgroundPosition: "center" }}
            >
              <span className="flex items-center justify-between">
                <span className="text-lg font-bold">El desafío del Libertador</span>
                <span aria-hidden="true" className="text-xl">›</span>
              </span>
              <span className="mt-2 flex items-center gap-3 border-t border-white/20 pt-2">
                <span className="text-center">
                  <span className="block text-3xl font-bold leading-none">{resumen.puntos}</span>
                  <span className="text-xs font-semibold text-white/90">de {resumen.total}</span>
                </span>
                <span className="flex flex-1 justify-end gap-1.5" aria-hidden="true">
                  {resumen.insignias.map((i) => <Insignia key={i.id} insignia={i} tamano="h-11 w-11" />)}
                </span>
              </span>
            </Link>
          )}
        </>
      )}
    </div>
  );
}
