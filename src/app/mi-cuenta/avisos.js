"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

// Indicadores de novedades del menú de Mi Cuenta. Lo que ya se vio en
// Mensajes y Social se recuerda en este dispositivo.

const EVENTO = "azimut-vistos";

function suscribir(avisar) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

function leer(clave) {
  try {
    return window.localStorage.getItem(clave) ?? "{}";
  } catch {
    return "{}";
  }
}

function interpretar(texto) {
  try {
    return JSON.parse(texto) ?? {};
  } catch {
    return {};
  }
}

function marcarVistos(clave, seccion, claves) {
  try {
    const vistos = interpretar(leer(clave));
    window.localStorage.setItem(clave, JSON.stringify({ ...vistos, [seccion]: claves }));
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    // Sin almacenamiento (modo privado estricto) el indicador queda a la vista.
  }
}

// avisos: { mensajes: [ids sin leer], social: [claves de hoy], encuestas: n,
//           sugerencias: [ids con respuesta] }
// Devuelve lo que hay que mostrar al lado de cada ítem del menú.
export function useAvisos({ miembroId, avisos, activa }) {
  const clave = `azimut-vistos-${miembroId}`;
  // En el servidor es null: no se muestra nada hasta saber qué se vio.
  const guardado = useSyncExternalStore(suscribir, () => leer(clave), () => null);
  const { mensajes = [], social = [], encuestas = 0, sugerencias = [] } = avisos ?? {};

  // Al entrar a la sección, lo que hay en ella pasa a estar visto.
  useEffect(() => {
    if (activa === "mensajes") marcarVistos(clave, "mensajes", mensajes);
    if (activa === "social") marcarVistos(clave, "social", social);
    if (activa === "sugerencias") marcarVistos(clave, "sugerencias", sugerencias);
  }, [activa, clave, mensajes, social, sugerencias]);

  if (guardado === null) return {};
  const vistos = interpretar(guardado);
  const nuevos = (claves, seccion) => claves.filter((c) => !vistos[seccion]?.includes(c));

  return {
    mensajes: nuevos(mensajes, "mensajes").length,
    social: nuevos(social, "social").length > 0,
    encuestas,
    sugerencias: nuevos(sugerencias, "sugerencias").length,
  };
}

// Pide los datos de nuevo, para que los indicadores no queden viejos, al
// volver a la app que quedó en segundo plano y cuando llega una notificación.
export function useRefrescarAlVolver(esperaMs = 60_000) {
  const router = useRouter();
  const ultima = useRef(null);

  useEffect(() => {
    ultima.current = Date.now();
    function alVolver() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - ultima.current < esperaMs) return;
      ultima.current = Date.now();
      router.refresh();
    }
    const alLlegarAviso = (e) => {
      if (e.data?.tipo === "azimut-novedad") router.refresh();
    };
    document.addEventListener("visibilitychange", alVolver);
    navigator.serviceWorker?.addEventListener("message", alLlegarAviso);
    return () => {
      document.removeEventListener("visibilitychange", alVolver);
      navigator.serviceWorker?.removeEventListener("message", alLlegarAviso);
    };
  }, [router, esperaMs]);
}

// valor: un número (cantidad) o true (solo un punto).
export function Globo({ valor, className = "" }) {
  if (!valor) return null;
  if (valor === true) {
    return (
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500 ${className}`}>
        <span className="sr-only">Hay novedades</span>
      </span>
    );
  }
  return (
    <span
      className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-bold text-white ${className}`}
    >
      {valor > 9 ? "9+" : valor}
      <span className="sr-only"> sin ver</span>
    </span>
  );
}
