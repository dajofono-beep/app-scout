"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { dibujarPdf } from "@/lib/pdf/dibujar-pdf";
import { obtenerDocumento } from "@/lib/bitacora/documento-guardado";
import { formatoPeso } from "@/lib/bitacora/reglas";
import { cambiarFavorito } from "../../actions";
import { origen } from "../../enlace-tarjeta";

const BOTON = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sky-600";

// El nombre con el que se comparte o descarga sale del título.
export const nombreDeArchivo = (titulo) => `${titulo.replace(/[\\/:*?"<>|]/g, "").trim() || "documento"}.pdf`;

export default function Visor({ tarjeta, favoritaInicial }) {
  const router = useRouter();
  const hojasRef = useRef(null);
  const archivoRef = useRef(null);
  const [intento, setIntento] = useState(0);
  const [estado, setEstado] = useState("cargando");
  const [paginas, setPaginas] = useState(0);
  const [archivoListo, setArchivoListo] = useState(false);
  const [ampliado, setAmpliado] = useState(false);
  const [demora, setDemora] = useState(false);
  const [aviso, setAviso] = useState("");
  const [favorita, setFavorita] = useState(favoritaInicial);
  const [guardandoFavorita, setGuardandoFavorita] = useState(false);
  const relojAviso = useRef(null);

  const { id, version, titulo } = tarjeta;
  const enlaceDirecto = `/mi-cuenta/bitacora/tarjeta/${id}/documento`;

  function avisar(texto) {
    clearTimeout(relojAviso.current);
    setAviso(texto);
    relojAviso.current = setTimeout(() => setAviso(""), 4000);
  }
  useEffect(() => () => clearTimeout(relojAviso.current), []);

  // Al estar en la tarjeta ya no hay un desafío "abierto desde acá" pendiente.
  useEffect(() => {
    origen.desafioDesde = null;
  }, []);

  useEffect(() => {
    let activo = true;
    let dibujo = null;
    const contenedor = hojasRef.current;
    const reloj = setTimeout(() => activo && setDemora(true), 15000);

    (async () => {
      try {
        const { bytes } = await obtenerDocumento({ id, version });
        if (!activo) return;
        // El archivo queda listo antes de tocar Compartir: iPhone exige abrir
        // el menú en el mismo momento del toque.
        archivoRef.current = new File([bytes], nombreDeArchivo(titulo), { type: "application/pdf" });
        setArchivoListo(true);
        dibujo = dibujarPdf({ bytes, contenedor, alDibujarPagina: (n) => activo && setPaginas(n) });
        await dibujo.terminado;
        if (!activo) return;
        setEstado("listo");
        setDemora(false);
      } catch (error) {
        // Si la persona ya salió, el corte de la carga es esperable.
        if (!activo) return;
        console.error(error);
        setEstado("error");
      } finally {
        clearTimeout(reloj);
      }
    })();

    return () => {
      activo = false;
      clearTimeout(reloj);
      dibujo?.cancelar();
    };
  }, [id, version, titulo, intento]);

  function reintentar() {
    setEstado("cargando");
    setPaginas(0);
    setDemora(false);
    setIntento((n) => n + 1);
  }

  function volver() {
    if (origen.desdeListado) router.back();
    else router.replace(`/mi-cuenta/bitacora/categoria/${tarjeta.categoria}`);
  }

  async function alternarFavorita() {
    const nueva = !favorita;
    setFavorita(nueva);
    setGuardandoFavorita(true);
    try {
      const r = await cambiarFavorito(id, nueva);
      if (!r.ok) throw new Error(r.error);
      avisar(nueva ? "Guardada en favoritos" : "Quitada de favoritos");
    } catch (error) {
      setFavorita(!nueva);
      avisar(error.message || "No pudimos guardar el cambio. Probá de nuevo.");
    } finally {
      setGuardandoFavorita(false);
    }
  }

  function descargar() {
    const url = URL.createObjectURL(archivoRef.current);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = archivoRef.current.name;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  // Abre el menú de compartir del celular; si no se puede, descarga el archivo.
  async function compartir() {
    const archivo = archivoRef.current;
    if (!archivo) return;
    if (!navigator.canShare?.({ files: [archivo] })) {
      descargar();
      avisar("Este equipo no permite compartir desde la app: descargamos el PDF.");
      return;
    }
    try {
      await navigator.share({ files: [archivo] });
    } catch (error) {
      if (error?.name === "AbortError") return; // La persona cerró el menú.
      descargar();
      avisar("No se pudo abrir el menú para compartir: descargamos el PDF.");
    }
  }

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 -mt-4 bg-sky-50 px-2 py-2 md:mx-0 md:mt-0 md:px-0">
        <div className="flex items-center gap-1 rounded-2xl bg-white p-2 shadow-sm">
          <button type="button" onClick={volver} aria-label="Volver" className={BOTON}>
            <img src="/Atras.png" alt="" className="h-[34px] w-[34px] object-contain" />
          </button>
          <div className="min-w-0 flex-1 pl-0.5">
            <h1 className="line-clamp-2 text-[14.5px] font-bold leading-tight">{titulo}</h1>
            <p className="truncate text-xs font-semibold text-slate-500">{tarjeta.nombreCategoria}</p>
          </div>
          <button
            type="button"
            onClick={() => setAmpliado((a) => !a)}
            aria-pressed={ampliado}
            aria-label="Ampliar el texto"
            className={`${BOTON} ${ampliado ? "bg-sky-600 text-white" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d={ampliado ? "M20 20l-3.8-3.8M8 11h6" : "M20 20l-3.8-3.8M8 11h6M11 8v6"} />
            </svg>
          </button>
          <button
            type="button"
            onClick={alternarFavorita}
            disabled={guardandoFavorita}
            aria-pressed={favorita}
            aria-label={favorita ? "Quitar de favoritos" : "Guardar en favoritos"}
            className={`${BOTON} ${favorita ? "bg-sky-600 text-white" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill={favorita ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3.5h12v17l-6-4.2-6 4.2z" />
            </svg>
          </button>
          {tarjeta.compartible && (
            <button
              type="button"
              onClick={compartir}
              disabled={!archivoListo}
              aria-label="Compartir el PDF"
              className={`${BOTON} disabled:opacity-40`}
            >
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
              </svg>
            </button>
          )}
        </div>
        {aviso && (
          <p role="status" className="mt-2 rounded-xl bg-slate-800 px-3 py-2 text-sm font-semibold text-white">{aviso}</p>
        )}
      </div>

      {estado === "cargando" && paginas === 0 && (
        <div role="status" aria-label="Cargando documento" className="grid animate-pulse gap-3 pt-2">
          <div className="aspect-[944/562] rounded-3xl bg-sky-100" />
          <div className="h-6 w-2/5 rounded-full bg-sky-100" />
          <div className="h-8 w-11/12 rounded-full bg-sky-100" />
          <div className="h-48 rounded-3xl bg-sky-100" />
        </div>
      )}

      {demora && estado === "cargando" && (
        <p className="py-2 text-center text-sm font-semibold text-slate-600">
          Está tardando más de lo normal.{" "}
          {tarjeta.compartible && <a href={enlaceDirecto} className="text-sky-700 underline">Abrir el PDF sin el visor</a>}
        </p>
      )}

      {estado === "error" && (
        <div className="mt-2 rounded-2xl bg-white p-5 text-center shadow-sm">
          <p className="font-bold">No pudimos abrir el documento</p>
          <p className="mt-1 text-sm font-medium text-slate-600">Revisá tu conexión y probá de nuevo.</p>
          <button type="button" onClick={reintentar} className="mt-3 rounded-full bg-sky-600 px-6 py-2.5 text-sm font-bold text-white">
            Reintentar
          </button>
          {tarjeta.compartible && (
            <a href={enlaceDirecto} className="mt-2 block py-1 text-sm font-semibold text-sky-700 underline">
              Abrir el PDF sin el visor
            </a>
          )}
        </div>
      )}

      {/* Las páginas van de borde a borde: su fondo es el mismo de la app. */}
      <div className="-mx-4 overflow-x-auto overscroll-x-contain">
        <div ref={hojasRef} className={ampliado ? "w-[165%]" : "w-full"} />
      </div>

      {tarjeta.compartible && archivoListo && estado === "listo" && (
        <button type="button" onClick={descargar} className="mt-4 block w-full rounded-full border-2 border-sky-600 py-2.5 text-sm font-bold text-sky-700">
          Descargar PDF ({formatoPeso(tarjeta.bytes)})
        </button>
      )}
    </div>
  );
}
