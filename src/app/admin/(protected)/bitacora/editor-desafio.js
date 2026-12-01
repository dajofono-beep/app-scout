"use client";

import { useState } from "react";
import {
  MAX_ENUNCIADO, MAX_EXPLICACION, MAX_RESPUESTA, PUNTOS_PRIMER_INTENTO, copiarDesafio, estaVacia, faltaEn,
  preguntaVacia,
} from "@/lib/bitacora/desafio";
import { corregirClave, vistaPreviaCorreccion } from "./actions";

const CAMPO = "w-full border border-slate-200 rounded-xl px-3 py-2 text-sm";
const ROTULO = "block text-xs font-semibold text-slate-600 mb-1";
const CHICO = "text-xs font-bold rounded-full border border-slate-300 text-slate-700 px-3 py-1.5 disabled:opacity-40";

// Corregir una clave mal cargada: se elige la respuesta correcta, se ve a cuántos
// participantes les suma puntos y recién después se aplica. Nunca quita puntos.
function Correccion({ tarjetaId, base, info, sinCambios, alTerminar }) {
  const [abierta, setAbierta] = useState(false);
  const [elegida, setElegida] = useState(base.correcta);
  const [explicacion, setExplicacion] = useState(base.explicacion);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);
  const [ocupada, setOcupada] = useState(false);

  async function ver() {
    setOcupada(true);
    setError(null);
    setResumen(null);
    try {
      const r = await vistaPreviaCorreccion(info.preguntaId, info.opcionIds[elegida]);
      if (r.ok) setResumen({ participantes: r.participantes, puntos: r.puntos });
      else setError(r.error);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setOcupada(false);
    }
  }

  async function aplicar() {
    setOcupada(true);
    setError(null);
    try {
      const r = await corregirClave(tarjetaId, info.preguntaId, info.opcionIds[elegida], explicacion);
      if (r.ok) {
        setAbierta(false);
        alTerminar(`Respuesta corregida. ${r.participantes === 0 ? "No cambió el puntaje de nadie." : `Sumó ${r.puntos} puntos a ${r.participantes} ${r.participantes === 1 ? "participante" : "participantes"}.`}`, {
          correcta: elegida,
          explicacion: explicacion.trim() || base.explicacion,
        });
      } else setError(r.error);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setOcupada(false);
    }
  }

  if (!abierta) {
    return (
      <div className="rounded-xl bg-amber-50 p-3">
        <p className="text-xs font-semibold text-amber-900">
          {info.participantes} {info.participantes === 1 ? "participante respondió" : "participantes respondieron"} esta pregunta. Se puede cambiar la redacción, pero no la respuesta correcta.
        </p>
        <button type="button" disabled={!sinCambios} onClick={() => setAbierta(true)} className={`${CHICO} mt-2`}>
          Corregir la respuesta correcta
        </button>
        {!sinCambios && <p className="mt-1 text-xs text-amber-900">Guardá los cambios antes de corregir.</p>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2">
      <p className="text-sm font-bold">Corregir y recalcular</p>
      <p className="text-xs text-slate-700">
        Elegí cuál es la respuesta correcta. A quienes ya la habían elegido se les suman los puntos que les corresponden.
        <b> A nadie se le quita ningún punto</b> ni se supera {PUNTOS_PRIMER_INTENTO} por pregunta.
      </p>
      <fieldset className="space-y-1">
        <legend className="sr-only">Respuesta correcta</legend>
        {base.opciones.map((texto, k) => (
          <label key={k} className="flex items-center gap-2 text-sm">
            <input type="radio" checked={elegida === k} onChange={() => { setElegida(k); setResumen(null); }} />
            {texto}
          </label>
        ))}
      </fieldset>
      <div>
        <label className={ROTULO}>Explicación (opcional: si la dejás igual, no cambia)</label>
        <textarea rows={2} maxLength={MAX_EXPLICACION} value={explicacion} onChange={(e) => setExplicacion(e.target.value)} className={CAMPO} />
      </div>
      {resumen && (
        <p role="status" className="rounded-lg bg-white px-3 py-2 text-sm font-semibold">
          {resumen.participantes === 0
            ? "No cambia el puntaje de nadie."
            : `Suma ${resumen.puntos} puntos a ${resumen.participantes} ${resumen.participantes === 1 ? "participante" : "participantes"}.`}
        </p>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={ocupada || elegida === null} onClick={ver} className={CHICO}>Ver qué cambia</button>
        <button type="button" disabled={ocupada || !resumen} onClick={aplicar} className="rounded-full bg-amber-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40">
          Corregir y recalcular
        </button>
        <button type="button" disabled={ocupada} onClick={() => setAbierta(false)} className={CHICO}>Cancelar</button>
      </div>
    </div>
  );
}

// slots: las tres preguntas en edición. base: lo último que se guardó. info:
// por pregunta, sus identificadores y cuántos respondieron (o null).
export default function EditorDesafio({ tarjetaId, slots, alCambiar, base, info, estado, bloqueado, alCorregir, seleccionada, alElegir }) {
  const [confirmandoVaciar, setConfirmandoVaciar] = useState(false);
  const sinCambios = JSON.stringify(slots) === JSON.stringify(base);

  function cambiar(i, parte) {
    const nuevos = copiarDesafio(slots);
    nuevos[i] = { ...nuevos[i], ...parte };
    alCambiar(nuevos);
  }
  function cambiarRespuesta(i, k, texto) {
    const opciones = [...slots[i].opciones];
    opciones[k] = texto;
    cambiar(i, { opciones });
  }

  return (
    <div className="space-y-2">
      {slots.map((q, i) => {
        const falta = estaVacia(q) ? null : faltaEn(q);
        const respuestas = info[i];
        const bloqueadaLaCorrecta = Boolean(respuestas);
        return (
          <details key={i} open={seleccionada === i} onToggle={(e) => e.currentTarget.open && alElegir(i)} className="rounded-xl border border-slate-200">
            <summary className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm font-bold">
              <span className="shrink-0">Pregunta {i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-medium text-slate-600">{q.enunciado || "Sin escribir"}</span>
              {estaVacia(q) ? null : falta ? (
                <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Falta</span>
              ) : (
                <span aria-label="Completa" className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">✓</span>
              )}
            </summary>
            <div className="space-y-3 px-3 pb-3">
              <div>
                <div className="flex justify-between"><label htmlFor={`enunciado-${i}`} className={ROTULO}>Enunciado</label><span className="text-xs text-slate-500">{q.enunciado.length}/{MAX_ENUNCIADO}</span></div>
                <input id={`enunciado-${i}`} value={q.enunciado} maxLength={MAX_ENUNCIADO} onChange={(e) => cambiar(i, { enunciado: e.target.value })} className={CAMPO} />
              </div>
              <fieldset className="min-w-0">
                <legend className={ROTULO}>Respuestas <span className="font-normal">· marcá la correcta</span></legend>
                <div className="space-y-1.5">
                  {q.opciones.map((texto, k) => (
                    <div key={k} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correcta-${i}`}
                        checked={q.correcta === k}
                        disabled={bloqueadaLaCorrecta}
                        onChange={() => cambiar(i, { correcta: k })}
                        aria-label={`Respuesta ${k + 1} es la correcta`}
                      />
                      <input
                        value={texto}
                        maxLength={MAX_RESPUESTA}
                        onChange={(e) => cambiarRespuesta(i, k, e.target.value)}
                        aria-label={`Respuesta ${k + 1}`}
                        className={`${CAMPO} ${q.correcta === k ? "border-green-400 bg-green-50" : ""}`}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
              <div>
                <div className="flex justify-between"><label htmlFor={`explicacion-${i}`} className={ROTULO}>Explicación <span className="font-normal">· se muestra después de acertar</span></label><span className="text-xs text-slate-500">{q.explicacion.length}/{MAX_EXPLICACION}</span></div>
                <textarea id={`explicacion-${i}`} rows={2} value={q.explicacion} maxLength={MAX_EXPLICACION} onChange={(e) => cambiar(i, { explicacion: e.target.value })} className={CAMPO} />
              </div>
              {respuestas && (
                <Correccion
                  key={`${respuestas.preguntaId}-${JSON.stringify(base[i])}`}
                  tarjetaId={tarjetaId}
                  base={base[i]}
                  info={respuestas}
                  sinCambios={sinCambios}
                  alTerminar={(texto, cambios) => alCorregir(i, texto, cambios)}
                />
              )}
            </div>
          </details>
        );
      })}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {confirmandoVaciar ? (
          <>
            <span className="text-xs font-semibold text-red-700">¿Borrar las tres preguntas?</span>
            <button type="button" className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white" onClick={() => { alCambiar([preguntaVacia(), preguntaVacia(), preguntaVacia()]); setConfirmandoVaciar(false); }}>
              Sí, vaciar
            </button>
            <button type="button" className={CHICO} onClick={() => setConfirmandoVaciar(false)}>No</button>
          </>
        ) : (
          <button type="button" disabled={bloqueado || estado === "sin"} onClick={() => setConfirmandoVaciar(true)} className={CHICO}>
            Vaciar el desafío
          </button>
        )}
        {bloqueado && <span className="text-xs text-slate-600">Ya tiene respuestas: no se puede vaciar.</span>}
      </div>
    </div>
  );
}
