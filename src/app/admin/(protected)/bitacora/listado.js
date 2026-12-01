"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIAS, nombreCategoria } from "@/lib/bitacora/categorias";
import { formatoPeso } from "@/lib/bitacora/reglas";
import { cambiarTarjeta } from "./actions";
import EtiquetaDesafio from "./estado-desafio-etiqueta";

const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
const CAMPO = "w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white";

export default function Listado({ tarjetas }) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("");
  const [desafio, setDesafio] = useState("");
  const [ocupada, setOcupada] = useState(null);
  const [error, setError] = useState(null);

  const q = normalizar(busqueda.trim());
  const filtradas = tarjetas.filter(
    (t) =>
      (!q || normalizar(`${t.titulo} ${t.etiquetas.join(" ")}`).includes(q)) &&
      (!categoria || t.categoria === categoria) &&
      (!estado || (estado === "visibles") === t.visible) &&
      (!desafio || t.desafio === desafio),
  );

  async function cambiar(id, cambio) {
    setOcupada(id);
    setError(null);
    try {
      const r = await cambiarTarjeta(id, cambio);
      if (!r.ok) setError(r.error);
      else router.refresh();
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setOcupada(null);
    }
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm p-3 mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por título o etiqueta"
          aria-label="Buscar por título o etiqueta"
          className={CAMPO}
        />
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría" className={CAMPO}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado" className={CAMPO}>
          <option value="">Todos los estados</option>
          <option value="visibles">Visibles</option>
          <option value="ocultas">Ocultas</option>
        </select>
        <select value={desafio} onChange={(e) => setDesafio(e.target.value)} aria-label="Desafío" className={CAMPO}>
          <option value="">Todos los desafíos</option>
          <option value="listo">Listo</option>
          <option value="incompleto">Incompleto</option>
          <option value="sin">Sin desafío</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-xl bg-red-50 text-red-700 text-sm font-semibold px-4 py-2.5">{error}</p>
      )}

      <ul className="bg-white rounded-2xl shadow-sm divide-y divide-slate-100">
        {filtradas.map((t) => (
          <li key={t.id} className="p-3 flex items-center gap-3 flex-wrap md:flex-nowrap hover:bg-slate-50">
            <div className="w-[72px] h-[42px] rounded-lg bg-sky-100 overflow-hidden shrink-0">
              {t.portada && <img src={t.portada} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1 basis-40">
              <Link href={`/admin/bitacora/${t.id}`} className="font-semibold text-slate-800 hover:underline">
                {t.titulo}
              </Link>
              <p className="text-xs text-slate-500 truncate">
                PDF · {t.paginas} {t.paginas === 1 ? "página" : "páginas"} · {formatoPeso(t.bytes)}
                {t.etiquetas.length > 0 && ` · ${t.etiquetas.join(", ")}`}
              </p>
              <p className="text-xs text-slate-600">{nombreCategoria(t.categoria)}</p>
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <EtiquetaDesafio estado={t.desafio} />
              <button
                type="button"
                disabled={ocupada === t.id}
                onClick={() => cambiar(t.id, { destacada: !t.destacada })}
                aria-pressed={t.destacada}
                aria-label={t.destacada ? `Quitar destacada: ${t.titulo}` : `Destacar: ${t.titulo}`}
                title={t.destacada ? "Destacada" : "No destacada"}
                className={`w-9 h-9 rounded-full text-xl leading-none disabled:opacity-40 ${t.destacada ? "text-amber-500" : "text-slate-400"}`}
              >
                {t.destacada ? "★" : "☆"}
              </button>
              <button
                type="button"
                disabled={ocupada === t.id}
                onClick={() => cambiar(t.id, { visible: !t.visible })}
                title={t.visible ? "Tocá para ocultarla" : "Tocá para mostrarla"}
                aria-label={`${t.visible ? "Visible. Ocultar" : "Oculta. Mostrar"}: ${t.titulo}`}
                className={`w-[72px] text-xs font-semibold py-1.5 rounded-full disabled:opacity-40 ${
                  t.visible ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"
                }`}
              >
                {t.visible ? "Visible" : "Oculta"}
              </button>
              <Link href={`/admin/bitacora/${t.id}`} className="text-sky-700 hover:underline text-sm font-semibold">
                Editar
              </Link>
            </div>
          </li>
        ))}
        {filtradas.length === 0 && (
          <li className="p-4 text-sm text-slate-500">
            {tarjetas.length === 0 ? "Todavía no hay tarjetas." : "Ninguna tarjeta coincide con la búsqueda."}
          </li>
        )}
      </ul>
    </>
  );
}
