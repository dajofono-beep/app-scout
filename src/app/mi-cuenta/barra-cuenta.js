"use client";

import { useState } from "react";
import Link from "next/link";
import LogoutButton from "./logout-button";
import FotoPerfilZoom from "./foto-perfil-zoom";
import { itemsDeMenu, FONDO_MENU } from "./items-cuenta";
import IconoDesafio from "./icono-desafio";
import { Globo } from "./avisos";


function IconoMenu({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={className}
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

// Barra superior mobile (menú + nombre/rama), compartida entre CuentaNav
// (donde "onSeleccionar" cambia de pestaña sin navegar) y páginas aparte
// como Perfil (sin "onSeleccionar", los ítems navegan a /mi-cuenta).
//
// El menú es un cajón que se desliza desde la izquierda por encima de
// todo el contenido (no empuja la pantalla hacia abajo como un panel
// desplegable normal), con un fondo oscuro detrás que lo cierra al
// tocar cualquier parte de la pantalla.
export default function BarraCuenta({
  nombreCompleto,
  ramaNombre,
  fotoUrl,
  activa,
  onSeleccionar,
  bitacoraVisible = false,
  sugerenciasVisible = false,
  franja = null,
  globos = {},
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const items = itemsDeMenu(sugerenciasVisible);

  // Con el menú cerrado, un punto sobre el botón avisa que hay algo adentro.
  const hayNovedades = Object.values(globos).some(Boolean);

  function elegir(id) {
    onSeleccionar?.(id);
    setMenuAbierto(false);
  }

  function renderItem(item) {
    return onSeleccionar ? (
      <button
        key={item.id}
        type="button"
        onClick={() => elegir(item.id)}
        className={`flex items-center gap-2.5 text-left text-[17px] font-semibold ${
          activa === item.id ? "text-sky-600" : "text-slate-600 hover:text-sky-600"
        }`}
      >
        <img src={item.icono} alt="" className="w-[22px] h-[22px] shrink-0" />
        {item.texto}
        <Globo valor={globos[item.id]} />
      </button>
    ) : (
      <Link
        key={item.id}
        href="/mi-cuenta"
        onClick={() => setMenuAbierto(false)}
        className="flex items-center gap-2.5 text-[17px] font-semibold text-slate-600 hover:text-sky-600"
      >
        <img src={item.icono} alt="" className="w-[22px] h-[22px] shrink-0" />
        {item.texto}
      </Link>
    );
  }

  return (
    <div className="md:hidden bg-white border-b border-sky-100">
      <div className="flex items-center justify-between gap-2 p-4">
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label="Abrir menú"
          className="relative w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-sky-50"
        >
          <IconoMenu className="w-6 h-6" />
          <Globo valor={hayNovedades} className="absolute right-0.5 top-0.5 ring-2 ring-white" />
        </button>
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0 text-right">
            <p className="break-words font-bold text-slate-800 leading-tight">{nombreCompleto}</p>
            <p className="text-sm text-slate-400 leading-tight">{ramaNombre}</p>
          </div>
          <IconoDesafio resumen={franja} />
          <FotoPerfilZoom
            fotoUrl={fotoUrl}
            nombreCompleto={nombreCompleto}
            className="w-10 h-10 rounded-xl shrink-0 object-cover"
          />
        </div>
      </div>
      <div
        aria-hidden={!menuAbierto}
        onClick={() => setMenuAbierto(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          menuAbierto ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <div
        style={FONDO_MENU}
        className={`fixed inset-y-0 left-0 z-50 w-60 max-w-[65vw] shadow-xl transition-transform duration-300 ease-in-out ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-[18px] p-4">
          {items.slice(0, 4).map(renderItem)}
          {bitacoraVisible && (
            <Link
              href="/mi-cuenta/bitacora"
              onClick={() => setMenuAbierto(false)}
              className="flex items-center gap-2.5 text-[17px] font-semibold text-slate-600 hover:text-sky-600"
            >
              <img src="/bitacora/menu.svg" alt="" className="w-[22px] h-[22px] shrink-0" />
              Bitácora
            </Link>
          )}
          {items.slice(4).map(renderItem)}
          <Link
            href="/mi-cuenta/perfil"
            onClick={() => setMenuAbierto(false)}
            className="flex items-center gap-2.5 text-[17px] font-semibold text-slate-600 hover:text-sky-600"
          >
            <img
              src="/Barra Lateral Familias/Perfil.png"
              alt=""
              className="w-[22px] h-[22px] shrink-0"
            />
            Perfil
          </Link>
          <LogoutButton
            className="flex items-center gap-2.5 text-left text-[17px] font-semibold text-slate-600 hover:text-sky-600"
            icono="/Barra Lateral Familias/Salir.png"
            iconoClassName="w-[22px] h-[22px]"
          />
        </div>
      </div>
    </div>
  );
}
