"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIAS, nombreCategoria } from "@/lib/bitacora/categorias";
import {
  ETIQUETAS_SUGERIDAS, MAX_DESCRIPCION, MAX_ETIQUETA, MAX_ETIQUETAS, MAX_TITULO, formatoPeso,
} from "@/lib/bitacora/reglas";
import { DocumentoNoValido, portadaDeDocumento, portadaDeImagen, revisarPdf, sinAcentos } from "@/lib/pdf/revisar-pdf";
import { aPedido, copiarDesafio, desafioVacio, estadoDeDesafio, primerFaltante } from "@/lib/bitacora/desafio";
import { cambiarTarjeta, eliminarTarjeta, guardarDesafio, guardarTarjeta } from "./actions";
import EditorDesafio from "./editor-desafio";
import { subirArchivos } from "./subir";
import VistaPrevia from "./vista-previa";
import EtiquetaDesafio from "./estado-desafio-etiqueta";

const ROTULO = "block text-sm font-semibold text-slate-600 mb-1";
const CAMPO = "w-full border border-slate-200 rounded-xl px-4 py-2.5";
const CHICO = "text-xs font-bold rounded-full border border-slate-300 text-slate-700 px-3 py-1.5";

function useUrlDe(blob) {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}

// tarjeta: la que se edita, o null para una nueva. desafioBase: las tres
// preguntas guardadas (o null). respuestas: por pregunta, sus identificadores y
// cuántos participantes respondieron; "total" son los participantes de la tarjeta.
export default function TarjetaForm({ tarjeta = null, desafioBase = null, respuestas = { porPregunta: [null, null, null], total: 0 }, etiquetasUsadas = [] }) {
  const router = useRouter();
  const inputPdfRef = useRef(null);
  const autocompletados = useRef(new Set());
  const lecturaRef = useRef(0);

  const [campos, setCampos] = useState({
    titulo: tarjeta?.titulo ?? "",
    categoria: tarjeta?.categoria ?? "",
    descripcion: tarjeta?.descripcion ?? "",
    etiquetas: tarjeta?.etiquetas ?? [],
    destacada: tarjeta?.destacada ?? false,
    visible: tarjeta?.visible ?? false,
    compartible: tarjeta?.compartible ?? true,
  });
  const [revision, setRevision] = useState(null); // El PDF elegido, todavía sin subir.
  const [leyendo, setLeyendo] = useState(false);
  const [errorPdf, setErrorPdf] = useState(null);
  const [completado, setCompletado] = useState("");
  const [modoPortada, setModoPortada] = useState(tarjeta?.portadaUrl ? "actual" : "documento");
  const [imagenPropia, setImagenPropia] = useState(null);
  const [pestana, setPestana] = useState("tarjeta");
  const [otraEtiqueta, setOtraEtiqueta] = useState("");
  const [paso, setPaso] = useState(null); // Texto mientras se guarda.
  const [error, setError] = useState(null);
  const [guardado, setGuardado] = useState(false);
  const [confirmandoBorrar, setConfirmandoBorrar] = useState(false);
  const [slots, setSlots] = useState(() => (desafioBase ? copiarDesafio(desafioBase) : desafioVacio()));
  const [base, setBase] = useState(() => (desafioBase ? copiarDesafio(desafioBase) : desafioVacio()));
  const [preguntaAbierta, setPreguntaAbierta] = useState(0);
  const [avisoCorreccion, setAvisoCorreccion] = useState("");
  const desafio = estadoDeDesafio(slots);

  const urlDocumento = useUrlDe(revision?.portada);
  const urlPropia = useUrlDe(imagenPropia);
  const portadaVista =
    modoPortada === "propia" ? urlPropia : modoPortada === "documento" ? urlDocumento : tarjeta?.portadaUrl;

  // De dónde salen los datos del PDF para la vista previa: el recién elegido o
  // el que ya está cargado.
  const idActual = tarjeta?.id;
  const versionActual = tarjeta?.version;
  const bytesRevision = revision?.bytes;
  const obtenerBytes = useCallback(async () => {
    if (bytesRevision) return bytesRevision;
    const respuesta = await fetch(`/admin/bitacora/${idActual}/documento?v=${versionActual}`);
    if (!respuesta.ok) throw new Error(`La descarga respondió ${respuesta.status}`);
    return respuesta.arrayBuffer();
  }, [bytesRevision, idActual, versionActual]);
  const hayDocumento = Boolean(bytesRevision || idActual);

  function poner(nombre, valor) {
    autocompletados.current.delete(nombre);
    setGuardado(false);
    setCampos((c) => ({ ...c, [nombre]: valor }));
  }

  async function elegirPdf(archivo) {
    if (!archivo) return;
    const turno = ++lecturaRef.current;
    setErrorPdf(null);
    setError(null);
    setGuardado(false);
    setLeyendo(true);
    try {
      const resultado = await revisarPdf(archivo);
      if (turno !== lecturaRef.current) return;
      setRevision(resultado);
      setModoPortada((m) => (m === "propia" ? m : "documento"));

      // Completa lo que esté vacío, o lo que había completado el archivo anterior.
      const puestos = [];
      const nuevos = {};
      for (const [campo, valor, nombre] of [
        ["titulo", resultado.titulo, "el título"],
        ["categoria", resultado.categoria, "la categoría"],
      ]) {
        if (valor && (!campos[campo] || autocompletados.current.has(campo))) {
          nuevos[campo] = valor;
          autocompletados.current.add(campo);
          puestos.push(nombre);
        }
      }
      setCampos((c) => ({ ...c, ...nuevos }));
      setCompletado(puestos.join(" y "));
    } catch (e) {
      if (turno !== lecturaRef.current) return;
      // Un rechazo esperable (no es PDF, pesa demasiado) no es una falla.
      if (!(e instanceof DocumentoNoValido)) console.error(e);
      setErrorPdf(e instanceof DocumentoNoValido ? e.message : "No pudimos leer el archivo. Probá de nuevo.");
    } finally {
      if (turno === lecturaRef.current) setLeyendo(false);
    }
  }

  async function elegirImagen(archivo) {
    if (!archivo) return;
    setError(null);
    try {
      setImagenPropia(await portadaDeImagen(archivo));
      setModoPortada("propia");
      setGuardado(false);
    } catch (e) {
      setError(e.message);
    }
  }

  function alternarEtiqueta(nombre) {
    const esta = campos.etiquetas.includes(nombre);
    if (!esta && campos.etiquetas.length >= MAX_ETIQUETAS) {
      setError(`Hasta ${MAX_ETIQUETAS} etiquetas.`);
      return;
    }
    poner("etiquetas", esta ? campos.etiquetas.filter((e) => e !== nombre) : [...campos.etiquetas, nombre]);
  }

  function agregarEtiqueta() {
    const nombre = otraEtiqueta.trim();
    if (!nombre) return;
    const existente = opcionesEtiquetas.find((e) => sinAcentos(e) === sinAcentos(nombre)) ?? nombre;
    if (!campos.etiquetas.includes(existente)) alternarEtiqueta(existente);
    setOtraEtiqueta("");
  }

  function faltante() {
    if (!tarjeta && !revision) return "Falta el documento PDF.";
    if (!campos.titulo.trim()) return "Falta el título.";
    if (!campos.categoria) return "Elegí una categoría.";
    if (!campos.descripcion.trim()) return "Falta la descripción.";
    if (modoPortada === "propia" && !imagenPropia) return "Elegí la imagen de la tarjeta.";
    if (campos.visible && desafio === "incompleto") {
      return `El desafío está incompleto (${primerFaltante(slots)}). Completalo, vacialo o destildá “Visible para las familias”.`;
    }
    return null;
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardado(false);
    const falta = faltante();
    if (falta) {
      setError(falta);
      return;
    }
    setError(null);
    setGuardado(false);
    setAvisoCorreccion("");
    try {
      // El orden importa: la base no deja que una tarjeta visible tenga el
      // desafío incompleto. Para mostrarla, el desafío se guarda antes; para
      // ocultarla, se guarda primero la tarjeta y después el desafío.
      const desafioCambiado = Boolean(tarjeta) && JSON.stringify(slots) !== JSON.stringify(base);
      const ocultando = Boolean(tarjeta?.visible) && !campos.visible;
      const guardarElDesafio = async (motivo) => {
        setPaso("Guardando el desafío...");
        const guardadoDesafio = await guardarDesafio(tarjeta.id, aPedido(slots));
        if (!guardadoDesafio.ok) {
          setError(`${motivo}${guardadoDesafio.error}`);
          return false;
        }
        setBase(copiarDesafio(slots));
        return true;
      };
      if (desafioCambiado && !ocultando && !(await guardarElDesafio("El desafío no se guardó: "))) return;

      let portada = null;
      if (modoPortada === "propia") portada = imagenPropia;
      else if (modoPortada === "documento") {
        setPaso("Preparando la imagen...");
        portada = revision ? revision.portada : await portadaDeDocumento(await obtenerBytes());
      }

      if (revision || portada) setPaso("Subiendo...");
      const rutas = await subirArchivos({
        pdf: revision ? new Blob([revision.bytes], { type: "application/pdf" }) : null,
        portada,
      });

      setPaso("Guardando...");
      const resultado = await guardarTarjeta({
        ...campos,
        // Una tarjeta nueva se crea oculta y se muestra al final, con su desafío ya guardado.
        visible: tarjeta ? campos.visible : false,
        id: tarjeta?.id,
        pdf: revision ? { ruta: rutas.pdf, paginas: revision.paginas, texto: revision.texto } : null,
        portada: rutas.portada,
      });
      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      if (!tarjeta) {
        const idNueva = resultado.id;
        const irAEditar = (motivo) => router.push(`/admin/bitacora/${idNueva}?error=${encodeURIComponent(motivo.slice(0, 300))}`);
        if (desafio !== "sin") {
          setPaso("Guardando el desafío...");
          const d = await guardarDesafio(idNueva, aPedido(slots));
          if (!d.ok) return irAEditar(`La tarjeta se creó, pero el desafío no se guardó: ${d.error}`);
        }
        if (campos.visible) {
          setPaso("Mostrando la tarjeta...");
          const v = await cambiarTarjeta(idNueva, { visible: true });
          if (!v.ok) return irAEditar(`La tarjeta se creó, pero no se pudo mostrar: ${v.error}`);
        }
        router.push("/admin/bitacora?aviso=creada");
        return;
      }
      if (desafioCambiado && ocultando && !(await guardarElDesafio("La tarjeta se guardó, pero el desafío no: "))) {
        router.refresh();
        return;
      }
      setRevision(null);
      setImagenPropia(null);
      setModoPortada("actual");
      setCompletado("");
      setGuardado(true);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(err?.message || "Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setPaso(null);
    }
  }

  async function eliminar() {
    setError(null);
    setPaso("Eliminando...");
    try {
      const r = await eliminarTarjeta(tarjeta.id);
      if (r.ok) router.push("/admin/bitacora?aviso=eliminada");
      else setError(r.error);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setPaso(null);
      setConfirmandoBorrar(false);
    }
  }

  const opcionesEtiquetas = [...new Set([...ETIQUETAS_SUGERIDAS, ...etiquetasUsadas, ...campos.etiquetas])];
  const categoriaElegida = CATEGORIAS.find((c) => c.id === campos.categoria);
  const categoriaDistinta =
    revision && campos.categoria && !revision.textoPrimera.includes(sinAcentos(nombreCategoria(campos.categoria)));
  const ocupado = Boolean(paso) || leyendo;
  const documento = revision
    ? { nombre: revision.nombre, paginas: revision.paginas, tamano: revision.tamano }
    : tarjeta
      ? { nombre: "Documento cargado", paginas: tarjeta.paginas, tamano: tarjeta.bytes }
      : null;

  return (
    <div className="grid grid-cols-1 gap-4 items-start lg:grid-cols-[minmax(0,1fr)_340px]">
      <form onSubmit={guardar} noValidate className="min-w-0 bg-white rounded-2xl shadow-sm p-4 sm:p-5 space-y-4">
        <div>
          <p className={ROTULO}>Documento PDF *</p>
          <input
            ref={inputPdfRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              e.target.value = "";
              elegirPdf(archivo);
            }}
          />
          {documento ? (
            <div className="flex items-center gap-3 flex-wrap rounded-xl border border-sky-200 bg-sky-50 p-3">
              <span className="shrink-0 w-9 h-10 rounded bg-red-100 text-red-700 text-[10px] font-extrabold flex items-end justify-center pb-1">PDF</span>
              <div className="min-w-0 flex-1 basis-32">
                <p className="truncate text-sm font-bold text-sky-800">{documento.nombre}</p>
                <p className="text-xs text-slate-600">
                  {documento.paginas} {documento.paginas === 1 ? "página" : "páginas"} · {formatoPeso(documento.tamano)}
                  {revision && " · se sube al guardar"}
                </p>
              </div>
              <button type="button" className={CHICO} onClick={() => setPestana("documento")}>Ver</button>
              <button type="button" className={CHICO} disabled={ocupado} onClick={() => inputPdfRef.current?.click()}>Reemplazar</button>
            </div>
          ) : (
            <button
              type="button"
              disabled={ocupado}
              onClick={() => inputPdfRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                elegirPdf(e.dataTransfer.files?.[0]);
              }}
              className="w-full border-2 border-dashed border-sky-300 rounded-xl py-6 px-3 text-sm font-bold text-sky-700 bg-sky-50"
            >
              Elegir el PDF o arrastrarlo acá
              <span className="block mt-1 font-medium text-slate-600">Hasta 10 MB</span>
            </button>
          )}
          {leyendo && <p role="status" className="mt-2 text-sm font-semibold text-slate-600">Revisando el documento...</p>}
          {errorPdf && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{errorPdf}</p>}
          {revision && (
            <div className="mt-2 rounded-xl border border-slate-200 p-3">
              <p className="text-sm font-bold">
                {revision.controles.every((c) => c.ok) ? "El documento cumple con la plantilla" : "Revisá estos puntos antes de publicar"}
              </p>
              <ul className="mt-1.5 space-y-1">
                {revision.controles.map((c) => (
                  <li key={c.texto} className="flex gap-2 text-sm text-slate-700">
                    <span className={`shrink-0 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${c.ok ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>
                      {c.ok ? "✓" : "!"}
                    </span>
                    {c.texto}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {revision && completado && (
            <p className="mt-2 rounded-xl bg-sky-100 text-sky-900 text-sm font-semibold px-3 py-2">
              Completamos {completado} a partir del documento. Revisalo antes de publicar.
            </p>
          )}
        </div>

        <div>
          <div className="flex justify-between items-baseline">
            <label htmlFor="titulo" className={ROTULO}>Título *</label>
            <span className="text-xs text-slate-500">{campos.titulo.length}/{MAX_TITULO}</span>
          </div>
          <input id="titulo" value={campos.titulo} maxLength={MAX_TITULO} onChange={(e) => poner("titulo", e.target.value)} className={CAMPO} />
        </div>

        <div>
          <label htmlFor="categoria" className={ROTULO}>Categoría *</label>
          <select id="categoria" value={campos.categoria} onChange={(e) => poner("categoria", e.target.value)} className={`${CAMPO} bg-white`}>
            <option value="" disabled>Elegí una categoría...</option>
            {CATEGORIAS.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
          {categoriaElegida && <p className="mt-1 text-xs text-slate-600">{categoriaElegida.descripcion}</p>}
          {categoriaDistinta && (
            <p className="mt-2 rounded-xl bg-amber-100 text-amber-900 text-sm font-semibold px-3 py-2">
              La primera página no menciona “{nombreCategoria(campos.categoria)}”. Revisá que la categoría impresa en el PDF sea la misma.
            </p>
          )}
        </div>

        <div>
          <div className="flex justify-between items-baseline">
            <label htmlFor="descripcion" className={ROTULO}>Descripción breve *</label>
            <span className="text-xs text-slate-500">{campos.descripcion.length}/{MAX_DESCRIPCION}</span>
          </div>
          <textarea id="descripcion" rows={2} maxLength={MAX_DESCRIPCION} value={campos.descripcion} onChange={(e) => poner("descripcion", e.target.value)} className={CAMPO} />
          <p className="text-xs text-slate-500">Se ve en la tarjeta de la biblioteca.</p>
        </div>

        <fieldset className="min-w-0">
          <legend className={ROTULO}>Etiquetas (opcional)</legend>
          <div className="flex flex-wrap gap-2">
            {opcionesEtiquetas.map((nombre) => {
              const elegida = campos.etiquetas.includes(nombre);
              return (
                <button
                  key={nombre}
                  type="button"
                  aria-pressed={elegida}
                  onClick={() => alternarEtiqueta(nombre)}
                  className={`text-xs font-bold rounded-full border px-3 py-1.5 ${elegida ? "bg-sky-600 border-sky-600 text-white" : "border-slate-300 text-slate-700"}`}
                >
                  {nombre}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 mt-2">
            <input
              value={otraEtiqueta}
              maxLength={MAX_ETIQUETA}
              onChange={(e) => setOtraEtiqueta(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                agregarEtiqueta();
              }}
              placeholder="Otra etiqueta"
              aria-label="Otra etiqueta"
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm min-w-0 w-48"
            />
            <button type="button" className={CHICO} onClick={agregarEtiqueta}>Agregar</button>
          </div>
        </fieldset>

        <fieldset className="min-w-0 space-y-1.5">
          <legend className={ROTULO}>Imagen de la tarjeta</legend>
          {tarjeta?.portadaUrl && (
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" name="portada" checked={modoPortada === "actual"} onChange={() => setModoPortada("actual")} />
              Dejar la imagen actual
            </label>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="portada" checked={modoPortada === "documento"} onChange={() => setModoPortada("documento")} />
            Usar la imagen del documento (se toma de la primera página)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="portada" checked={modoPortada === "propia"} onChange={() => setModoPortada("propia")} />
            Subir otra imagen
          </label>
          {modoPortada === "propia" && (
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Imagen de la tarjeta"
              onChange={(e) => elegirImagen(e.target.files?.[0])}
              className="block w-full text-sm"
            />
          )}
        </fieldset>

        <div className="rounded-xl border border-slate-200 p-3">
          <p className="flex items-center gap-2 text-sm font-bold">
            Desafío <EtiquetaDesafio estado={desafio} />
          </p>
          <p className="mt-1 mb-3 text-xs text-slate-600">
            Tres preguntas basadas en el documento, con tres respuestas cada una. Suma hasta 30 puntos. Es opcional: la tarjeta
            se puede mostrar sin desafío. No se puede mostrar con el desafío a medias.
          </p>
          {respuestas.total > 0 && (
            <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              Esta tarjeta ya tiene respuestas de {respuestas.total} {respuestas.total === 1 ? "participante" : "participantes"}: se puede ocultar, pero no eliminar ni dejar el desafío incompleto.
            </p>
          )}
          <EditorDesafio
            tarjetaId={tarjeta?.id}
            slots={slots}
            alCambiar={(nuevos) => { setSlots(nuevos); setGuardado(false); }}
            base={base}
            info={respuestas.porPregunta}
            estado={desafio}
            bloqueado={respuestas.total > 0}
            alCorregir={(i, texto, cambios) => {
              // La base ya tiene la nueva correcta: lo que se ve tiene que coincidir.
              const aplicar = (actuales) => {
                const nuevos = copiarDesafio(actuales);
                nuevos[i] = { ...nuevos[i], ...cambios };
                return nuevos;
              };
              setSlots(aplicar);
              setBase(aplicar);
              setAvisoCorreccion(texto);
              router.refresh();
            }}
            seleccionada={preguntaAbierta}
            alElegir={setPreguntaAbierta}
          />
          {avisoCorreccion && <p role="status" className="mt-2 rounded-xl bg-green-100 px-3 py-2 text-sm font-semibold text-green-900">{avisoCorreccion}</p>}
        </div>

        <div className="space-y-2">
          {[
            ["destacada", "Destacada", "Aparece primero dentro de su categoría, con tarjeta grande."],
            ["compartible", "Se puede compartir", "Muestra el botón Compartir al leer el documento."],
            ["visible", "Visible para las familias", "Si no la tildás, queda guardada pero no aparece en Mi Cuenta."],
          ].map(([nombre, titulo, ayuda]) => (
            <label key={nombre} className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={campos[nombre]} onChange={(e) => poner(nombre, e.target.checked)} />
              <span>
                <b className="font-bold">{titulo}</b>
                <span className="block text-xs text-slate-600">{ayuda}</span>
              </span>
            </label>
          ))}
        </div>

        {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
        {guardado && <p role="status" className="rounded-xl bg-green-100 text-green-900 text-sm font-semibold px-3 py-2">Cambios guardados.</p>}

        <div className="flex gap-3 flex-wrap">
          <button type="submit" disabled={ocupado} className="flex-1 bg-sky-600 text-white rounded-full py-2.5 px-4 font-bold disabled:opacity-50">
            {paso ?? (tarjeta ? "Guardar cambios" : "Guardar tarjeta")}
          </button>
          <Link href="/admin/bitacora" className="rounded-full border border-slate-300 text-slate-700 py-2.5 px-5 font-bold text-center">
            {tarjeta ? "Volver" : "Cancelar"}
          </Link>
        </div>

        {tarjeta && (
          <div className="border-t border-slate-100 pt-3">
            {confirmandoBorrar ? (
              <div className="rounded-xl bg-red-50 p-3">
                <p className="text-sm font-semibold text-red-800">
                  Se eliminan la tarjeta, su documento y su desafío. No se puede deshacer.
                </p>
                <div className="flex gap-2 mt-2">
                  <button type="button" disabled={ocupado} onClick={eliminar} className="rounded-full bg-red-600 text-white px-4 py-2 text-sm font-bold disabled:opacity-50">
                    Sí, eliminar
                  </button>
                  <button type="button" onClick={() => setConfirmandoBorrar(false)} className="rounded-full border border-slate-300 text-slate-700 px-4 py-2 text-sm font-bold">
                    No
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button type="button" disabled={respuestas.total > 0} onClick={() => setConfirmandoBorrar(true)} className="rounded-full border border-red-300 text-red-600 px-4 py-2 text-sm font-bold disabled:opacity-40">
                  Eliminar tarjeta
                </button>
                {respuestas.total > 0 && <p className="mt-1 text-xs text-slate-600">Tiene respuestas: se puede ocultar, pero no eliminar.</p>}
              </>
            )}
          </div>
        )}
      </form>

      <VistaPrevia
        pestana={pestana}
        alElegirPestana={setPestana}
        campos={campos}
        portada={portadaVista}
        obtenerBytes={hayDocumento ? obtenerBytes : null}
        desafio={slots}
        preguntaVista={preguntaAbierta}
        alElegirPregunta={setPreguntaAbierta}
      />
    </div>
  );
}
