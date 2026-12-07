"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { PREGUNTAS_POR_TARJETA, PUNTOS_POR_PREGUNTA } from "@/lib/bitacora/puntaje";
import { responderPregunta } from "../../../actions";
import { marcarEntradaAPuntos, volverALaTarjeta } from "../../../enlace-tarjeta";
import { rutaParche } from "../../../insignias";

const TOTAL = PREGUNTAS_POR_TARJETA * PUNTOS_POR_PREGUNTA;
const ABIERTAS = new Set(["pendiente", "reintento"]);

const BOTON = "rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50";
const PRIMARIO = `${BOTON} bg-sky-600 text-white`;
const SECUNDARIO = `${BOTON} bg-white text-sky-700 shadow-sm`;

// El desafío de una tarjeta: de a una pregunta. La base comprueba la
// respuesta y calcula los puntos; esta pantalla solo muestra lo que devuelve.
// Si se sale a mitad, lo respondido ya está guardado.
export default function Desafio({ tarjeta, preguntasIniciales }) {
  const router = useRouter();
  // Los datos del servidor se leen una vez: responder vuelve a pedirlos y no
  // tiene que pisar lo que se está viendo.
  const [preguntas, setPreguntas] = useState(preguntasIniciales);
  const primeraAbierta = preguntasIniciales.findIndex((p) => ABIERTAS.has(p.estado));
  const [actual, setActual] = useState(primeraAbierta === -1 ? null : primeraAbierta);
  const [elegida, setElegida] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo, texto }
  const [insignias, setInsignias] = useState([]);
  const avisoRef = useRef(null);

  const puntos = preguntas.reduce((s, p) => s + (p.puntos || 0), 0);
  const resumen = actual === null;
  const paraManana = preguntas.filter((p) => p.estado === "manana").length;
  const pregunta = resumen ? null : preguntas[actual];

  function ir(i) {
    setActual(i);
    setElegida(null);
    setAviso(null);
  }

  function siguiente() {
    const despues = preguntas.findIndex((p, i) => i > actual && ABIERTAS.has(p.estado));
    const primera = preguntas.findIndex((p) => ABIERTAS.has(p.estado));
    const destino = despues !== -1 ? despues : primera;
    ir(destino === -1 ? null : destino);
  }

  function cambiar(i, cambios) {
    setPreguntas((lista) => lista.map((p, k) => (k === i ? { ...p, ...cambios } : p)));
  }

  async function responder() {
    if (!elegida || enviando) return;
    setEnviando(true);
    setAviso(null);
    try {
      const r = await responderPregunta(pregunta.id, elegida);
      if (!r.ok) throw Object.assign(new Error(r.error), { amigable: true });

      if (r.estado === "correcta") {
        const texto = pregunta.opciones.find((o) => o.id === elegida)?.texto ?? "";
        cambiar(actual, { estado: "resuelta", puntos: r.puntos, respuesta: texto, explicacion: r.explicacion, opciones: undefined });
        const nuevas = (r.premios_nuevos ?? []).filter((c) => !insignias.includes(c));
        if (nuevas.length) setInsignias((l) => [...l, ...nuevas]);
        setAviso({ tipo: "bien", puntos: r.puntos });
      } else if (r.estado === "incorrecta" || r.estado === "manana") {
        cambiar(actual, { estado: "manana", opciones: undefined });
        setAviso({ tipo: "mal" });
      } else if (r.estado === "ya_resuelta") {
        setAviso({ tipo: "error", texto: "Esta pregunta ya estaba resuelta. Actualizamos la pantalla." });
        setTimeout(() => window.location.reload(), 1200);
      } else {
        setAviso({ tipo: "error", texto: "Este desafío ya no está disponible." });
      }
    } catch (error) {
      setAviso({ tipo: "error", texto: error?.amigable ? error.message : "No pudimos guardar tu respuesta. Revisá la conexión y probá de nuevo." });
    } finally {
      setEnviando(false);
      setTimeout(() => avisoRef.current?.focus(), 50);
    }
  }

  const terminadaLaActual = pregunta && !ABIERTAS.has(pregunta.estado);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-xs font-bold text-sky-700">{tarjeta.nombreCategoria}</p>
        <h1 className="mt-0.5 text-[17px] font-bold leading-snug">{tarjeta.titulo}</h1>
        <div className="mt-3 flex items-center gap-2">
          <ol className="flex flex-1 gap-1.5" aria-label="Preguntas">
            {preguntas.map((p, i) => (
              <li key={p.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => ir(i)}
                  aria-label={`Pregunta ${i + 1}: ${p.estado === "resuelta" ? "resuelta" : p.estado === "manana" ? "para intentar mañana" : "sin resolver"}`}
                  aria-current={actual === i ? "step" : undefined}
                  className={`h-2.5 w-full rounded-full ${
                    p.estado === "resuelta" ? "bg-emerald-500" : p.estado === "manana" ? "bg-amber-400" : "bg-sky-100"
                  } ${actual === i ? "ring-2 ring-sky-600 ring-offset-2" : ""}`}
                />
              </li>
            ))}
          </ol>
          <p className="shrink-0 text-xs font-bold text-slate-600">{puntos} de {TOTAL} pts</p>
        </div>
      </section>

      {!resumen && (
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-500">Pregunta {actual + 1} de {preguntas.length}</p>
          <h2 className="mt-1 text-[17px] font-bold leading-snug">{pregunta.enunciado}</h2>

          {ABIERTAS.has(pregunta.estado) && (
            <fieldset className="mt-3" disabled={enviando}>
              <legend className="sr-only">Elegí una respuesta</legend>
              {pregunta.estado === "reintento" && (
                <p className="mb-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                  Es un reintento: acertar suma 5 puntos.
                </p>
              )}
              <div className="space-y-2">
                {pregunta.opciones.map((o) => (
                  <label
                    key={o.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 px-3.5 py-3 text-[15px] font-semibold leading-snug ${
                      elegida === o.id ? "border-sky-600 bg-sky-50" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`pregunta-${pregunta.id}`}
                      value={o.id}
                      checked={elegida === o.id}
                      onChange={() => setElegida(o.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-sky-600"
                    />
                    <span>{o.texto}</span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={responder} disabled={!elegida || enviando} className={`${PRIMARIO} mt-4 w-full`}>
                {enviando ? "Enviando…" : "Responder"}
              </button>
            </fieldset>
          )}

          {pregunta.estado === "resuelta" && (
            <div className="mt-3 space-y-2">
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-[15px] font-bold text-emerald-900">
                <span aria-hidden="true">✓</span>
                <span className="flex-1">{pregunta.respuesta}</span>
                <span className="shrink-0">+{pregunta.puntos}</span>
              </p>
              {pregunta.explicacion && (
                <p className="rounded-xl bg-sky-50 px-3.5 py-3 text-sm font-medium leading-relaxed text-slate-700">{pregunta.explicacion}</p>
              )}
            </div>
          )}

          {pregunta.estado === "manana" && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-3 text-sm font-semibold leading-relaxed text-amber-900">
              Esa no era la respuesta. Podés volver a intentarlo mañana, y si acertás suma 5 puntos.
            </p>
          )}

          <div ref={avisoRef} tabIndex={-1} role="status" className="outline-none">
            {aviso?.tipo === "bien" && <p className="sr-only">¡Correcto! Sumaste {aviso.puntos} puntos.</p>}
            {aviso?.tipo === "mal" && <p className="sr-only">Esa no era la respuesta. Podés intentarlo mañana.</p>}
            {aviso?.tipo === "error" && (
              <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-800">{aviso.texto}</p>
            )}
          </div>

          {terminadaLaActual && (
            <button type="button" onClick={siguiente} className={`${PRIMARIO} mt-4 w-full`}>
              {preguntas.some((p) => ABIERTAS.has(p.estado)) ? "Siguiente pregunta" : "Ver el resultado"}
            </button>
          )}
        </section>
      )}

      {insignias.map((id) => {
        const c = CATEGORIAS.find((x) => x.id === id);
        return c ? (
          <section key={id} role="status" className="flex items-center gap-3 rounded-2xl border-2 border-sky-500 bg-sky-100 p-4">
            <img src={rutaParche(c.id, true)} alt="" className="h-16 w-16 shrink-0 object-contain" />
            <div>
              <p className="text-xs font-bold text-sky-700">¡Insignia lograda!</p>
              <p className="font-bold leading-snug">{c.nombre}</p>
            </div>
          </section>
        ) : null;
      })}

      {resumen && (
        <section className="rounded-2xl bg-white p-5 text-center shadow-sm">
          <p className="text-4xl font-bold text-sky-700">{puntos} <span className="text-lg text-slate-500">de {TOTAL} pts</span></p>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            {paraManana === 0
              ? "¡Completaste este desafío!"
              : paraManana === 1
                ? "Te queda 1 pregunta para intentar mañana."
                : `Te quedan ${paraManana} preguntas para intentar mañana.`}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={() => volverALaTarjeta(router, tarjeta.id)} className={SECUNDARIO}>
              Volver a la tarjeta
            </button>
            <Link href="/mi-cuenta/bitacora/puntos" onClick={marcarEntradaAPuntos} className={PRIMARIO}>Ver El desafío del Libertador</Link>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">Tocá una pregunta de arriba para repasarla.</p>
        </section>
      )}
    </div>
  );
}
