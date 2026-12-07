// Esqueletos de carga de Administración: contornos con la forma de cada
// pantalla mientras llegan los datos (los usa el loading.js de cada ruta).
// El título va escrito de verdad, así se ve enseguida a dónde se entró.
function Bloque({ className = "" }) {
  return <div className={`rounded-lg bg-slate-200/80 ${className}`} />;
}

const TARJETA = "bg-white rounded-2xl shadow-sm p-4";

function Marco({ ancho, children }) {
  return (
    <div role="status" aria-label="Cargando" className={ancho}>
      {children}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

function Encabezado({ titulo, boton = false }) {
  return (
    <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
      {titulo ? (
        <h1 className="text-2xl font-bold">{titulo}</h1>
      ) : (
        <Bloque className="h-8 w-56 bg-white/80" />
      )}
      {boton && <div className="h-9 w-36 rounded-full bg-sky-600/40" />}
    </div>
  );
}

const PULSO = "animate-pulse motion-reduce:animate-none";

// Pantallas con listado en tabla.
export function EsqueletoTabla({ titulo, ancho = "max-w-3xl", boton = false, filas = 8 }) {
  return (
    <Marco ancho={ancho}>
      <Encabezado titulo={titulo} boton={boton} />
      <div className={`${TARJETA} ${PULSO}`}>
        <div className="flex gap-4 border-b border-slate-100 pb-3">
          <Bloque className="h-3 w-24" />
          <Bloque className="h-3 w-20" />
          <Bloque className="ml-auto h-3 w-16" />
        </div>
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-slate-100 py-3.5 last:border-0">
            <Bloque className={`h-4 ${i % 3 === 0 ? "w-2/5" : i % 3 === 1 ? "w-1/3" : "w-1/4"}`} />
            <Bloque className="h-4 w-20" />
            <Bloque className="ml-auto h-4 w-16" />
          </div>
        ))}
      </div>
    </Marco>
  );
}

// Pantallas con una tarjeta por elemento (administradores, Bitácora).
export function EsqueletoLista({ titulo, ancho = "max-w-lg", boton = false, filas = 4, arriba = null }) {
  return (
    <Marco ancho={ancho}>
      <Encabezado titulo={titulo} boton={boton} />
      {arriba}
      <div className={`space-y-2 ${PULSO}`}>
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className={`${TARJETA} flex items-center gap-3`}>
            <Bloque className="h-10 w-10 shrink-0" />
            <div className="flex-1 space-y-2">
              <Bloque className="h-4 w-2/5" />
              <Bloque className="h-3 w-1/4" />
            </div>
            <Bloque className="h-4 w-14" />
          </div>
        ))}
      </div>
    </Marco>
  );
}

export function EsqueletoBitacora() {
  return (
    <EsqueletoLista
      titulo="Bitácora de SanMa"
      ancho="max-w-5xl"
      boton
      filas={5}
      arriba={
        <div className={PULSO}>
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className={`${TARJETA} space-y-2`}>
                <Bloque className="h-4 w-48" />
                <Bloque className="h-3 w-3/4" />
              </div>
            ))}
          </div>
          <div className={`${TARJETA} mb-4`}>
            <Bloque className="h-10 w-full" />
          </div>
        </div>
      }
    />
  );
}

// Altas, ediciones y pantallas de configuración.
export function EsqueletoFormulario({ titulo, ancho = "max-w-lg", campos = 4 }) {
  return (
    <Marco ancho={ancho}>
      <Encabezado titulo={titulo} />
      <div className={`${TARJETA} space-y-4 ${PULSO}`}>
        {Array.from({ length: campos }, (_, i) => (
          <div key={i} className="space-y-2">
            <Bloque className="h-3 w-24" />
            <Bloque className="h-10 w-full" />
          </div>
        ))}
        <div className="h-10 w-36 rounded-full bg-sky-600/40" />
      </div>
    </Marco>
  );
}

export function EsqueletoResumen() {
  return (
    <Marco>
      <h1 className="text-2xl font-bold text-slate-800 mb-3">Resumen</h1>
      <div className={PULSO}>
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 mb-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${TARJETA} h-40 space-y-3 ${i === 0 ? "lg:col-span-1" : i === 1 ? "lg:col-span-3" : "lg:col-span-2"}`}>
              <Bloque className="h-4 w-32" />
              <Bloque className="h-12 w-24" />
              <Bloque className="h-3 w-3/4" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-8 gap-4 mb-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${TARJETA} h-56 space-y-3 ${i === 2 ? "lg:col-span-2" : "lg:col-span-3"}`}>
              <Bloque className="h-4 w-36" />
              <Bloque className="h-36 w-full" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className={`${TARJETA} space-y-3`}>
              <Bloque className="h-4 w-40" />
              <Bloque className="h-4 w-full" />
              <Bloque className="h-4 w-5/6" />
              <Bloque className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </Marco>
  );
}
