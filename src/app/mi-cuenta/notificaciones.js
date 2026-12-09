"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  activarNotificaciones,
  desactivarNotificaciones,
  endpointActual,
  estadoNotificaciones,
} from "@/lib/push/cliente";
import { probarNotificacion } from "./notificaciones-actions";

const PASOS_IOS =
  "En iPhone o iPad: tocá Compartir, elegí “Agregar a inicio” y abrí Azimut desde ese ícono.";

function useNotificaciones(clavePublica) {
  const [estado, setEstado] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!clavePublica) return;
    let vigente = true;
    estadoNotificaciones()
      .then((e) => vigente && setEstado(e))
      .catch(() => vigente && setEstado("desactivadas"));
    return () => {
      vigente = false;
    };
  }, [clavePublica]);

  async function ejecutar(accion) {
    setOcupado(true);
    setAviso("");
    try {
      await accion();
    } catch {
      setAviso("No se pudo completar. Probá de nuevo en un rato.");
    } finally {
      setOcupado(false);
    }
  }

  return {
    estado,
    ocupado,
    aviso,
    activar: () => ejecutar(async () => setEstado(await activarNotificaciones(clavePublica))),
    desactivar: () => ejecutar(async () => setEstado(await desactivarNotificaciones())),
    probar: () =>
      ejecutar(async () => {
        const { ok } = await probarNotificacion(await endpointActual());
        if (!ok) throw new Error("sin envío");
        setAviso("Enviada. Debería aparecer en unos segundos.");
      }),
  };
}

const boton = "rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50";
const principal = `${boton} bg-sky-600 text-white`;
const secundario = `${boton} border border-slate-200 text-slate-600`;

const CLAVE_DESCARTADA = "azimut-invitacion-descartada";

function suscribir(avisar) {
  window.addEventListener(CLAVE_DESCARTADA, avisar);
  return () => window.removeEventListener(CLAVE_DESCARTADA, avisar);
}

function descartada() {
  try {
    return window.localStorage.getItem(CLAVE_DESCARTADA) === "si";
  } catch {
    return false;
  }
}

function descartar() {
  try {
    window.localStorage.setItem(CLAVE_DESCARTADA, "si");
    window.dispatchEvent(new Event(CLAVE_DESCARTADA));
  } catch {
    // Sin almacenamiento volverá a aparecer.
  }
}

// Invitación en Principal. Desaparece al activarlas o al tocar "Ahora no"
// (quedan disponibles en Perfil).
export function InvitacionNotificaciones({ clavePublica }) {
  const { estado, ocupado, aviso, activar } = useNotificaciones(clavePublica);
  const oculta = useSyncExternalStore(suscribir, descartada, () => true);

  if (oculta || (estado !== "desactivadas" && estado !== "ios-instalar")) return null;

  return (
    <section className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm">
      <p className="text-sm font-bold text-slate-800">Activá las notificaciones</p>
      <p className="mt-0.5 text-sm text-slate-500">
        {estado === "ios-instalar"
          ? PASOS_IOS
          : "Enterate de los mensajes, encuestas, cumpleaños y fechas importantes."}
      </p>
      {aviso && <p className="mt-1 text-sm text-slate-500">{aviso}</p>}
      <div className="mt-3 flex gap-2">
        {estado === "desactivadas" && (
          <button type="button" onClick={activar} disabled={ocupado} className={principal}>
            {ocupado ? "Activando…" : "Activar"}
          </button>
        )}
        <button type="button" onClick={descartar} className={secundario}>
          Ahora no
        </button>
      </div>
    </section>
  );
}

const TEXTOS = {
  activadas: "Activadas en este dispositivo.",
  desactivadas: "Enterate de los mensajes, encuestas, cumpleaños y fechas importantes.",
  bloqueado:
    "Están bloqueadas para esta app. Habilitalas en los permisos de notificaciones del teléfono o del navegador.",
  "ios-instalar": PASOS_IOS,
  "no-soportado": "Este navegador no permite notificaciones.",
};

// Control completo, en Perfil.
export function SeccionNotificaciones({ clavePublica }) {
  const { estado, ocupado, aviso, activar, desactivar, probar } = useNotificaciones(clavePublica);

  if (!clavePublica) return null;

  return (
    <section className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="font-bold mb-1">Notificaciones</h2>
      <p className="text-sm text-slate-500">{estado ? TEXTOS[estado] : "Revisando…"}</p>
      {aviso && <p className="mt-1 text-sm font-semibold text-slate-600">{aviso}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {estado === "desactivadas" && (
          <button type="button" onClick={activar} disabled={ocupado} className={principal}>
            {ocupado ? "Activando…" : "Activar"}
          </button>
        )}
        {estado === "activadas" && (
          <>
            <button type="button" onClick={probar} disabled={ocupado} className={principal}>
              Enviar una de prueba
            </button>
            <button type="button" onClick={desactivar} disabled={ocupado} className={secundario}>
              Desactivar
            </button>
          </>
        )}
      </div>
    </section>
  );
}
