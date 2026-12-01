"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import LogoutButton from "./logout-button";
import FotoPerfilZoom from "./foto-perfil-zoom";
import { ITEMS } from "./items-cuenta";
import FranjaInsignias from "./franja-insignias";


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
  franja = null,
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  // La franja de insignias va entre el menú y el nombre. Si el nombre necesita
  // más de dos líneas, pasa a un renglón propio. Solo se mide con la franja
  // al costado; al cambiar el ancho de la pantalla se vuelve a probar.
  const [franjaAparte, setFranjaAparte] = useState(false);
  const nombreRef = useRef(null);
  const medir = useCallback(() => {
    const el = nombreRef.current;
    if (!el) return;
    const alto = parseFloat(getComputedStyle(el).lineHeight) || 20;
    if (el.scrollHeight / alto > 2.4) setFranjaAparte(true);
  }, []);
  useLayoutEffect(() => {
    if (franja) medir();
  }, [franja, nombreCompleto, medir]);
  useEffect(() => {
    if (!franja) return;
    let cuadro = 0;
    const probar = () => {
      setFranjaAparte(false);
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => requestAnimationFrame(medir));
    };
    window.addEventListener("resize", probar);
    return () => {
      window.removeEventListener("resize", probar);
      cancelAnimationFrame(cuadro);
    };
  }, [franja, medir]);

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
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-sky-50"
        >
          <IconoMenu className="w-6 h-6" />
        </button>
        {franja && !franjaAparte && <FranjaInsignias resumen={franja} />}
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0 text-right">
            <p ref={nombreRef} className="break-words font-bold text-slate-800 leading-tight">{nombreCompleto}</p>
            <p className="text-sm text-slate-400 leading-tight">{ramaNombre}</p>
          </div>
          <FotoPerfilZoom
            fotoUrl={fotoUrl}
            nombreCompleto={nombreCompleto}
            className="w-10 h-10 rounded-xl shrink-0 object-cover"
          />
        </div>
      </div>
      {franja && franjaAparte && (
        <div className="flex justify-center px-4 pb-3">
          <FranjaInsignias resumen={franja} />
        </div>
      )}

      <div
        aria-hidden={!menuAbierto}
        onClick={() => setMenuAbierto(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          menuAbierto ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <div
        style={{
          backgroundImage:
            "linear-gradient(rgba(2, 132, 199, 0.2), rgba(2, 132, 199, 0.2)), url('/fondo-sidebar_Micuenta.png')",
          backgroundSize: "cover",
          backgroundPosition: "right bottom",
          backgroundRepeat: "no-repeat",
        }}
        className={`fixed inset-y-0 left-0 z-50 w-60 max-w-[65vw] shadow-xl transition-transform duration-300 ease-in-out ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-[18px] p-4">
          {ITEMS.slice(0, 4).map(renderItem)}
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
          {ITEMS.slice(4).map(renderItem)}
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
