// Esqueleto de las pantallas secundarias de "Mi cuenta" (Perfil, detalle de
// una encuesta): misma tarjeta de título que TituloSeccion y el mismo ancho
// de página, con bloques grises donde van las tarjetas de contenido. Así,
// al entrar no hay un salto entre el indicador de carga y la pantalla real.
// "tarjetas" es una lista de alturas de bloque por tarjeta (cantidad de
// renglones simulados).
function Bloque({ className = "" }) {
  return <div className={`rounded-lg bg-slate-200/70 ${className}`} />;
}

export default function EsqueletoSeccion({ etiqueta, tarjetas }) {
  return (
    <div role="status" aria-label={etiqueta} className="min-h-screen bg-sky-50">
      <div className="mx-auto max-w-lg space-y-4 px-4 py-8 animate-pulse motion-reduce:animate-none">
        {/* Título: flecha para volver + ícono y nombre */}
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm">
          <Bloque className="h-12 w-12" />
          <div className="flex items-center gap-2">
            <Bloque className="h-8 w-8" />
            <Bloque className="h-4 w-24" />
          </div>
        </div>

        {tarjetas.map((renglones, i) => (
          <div key={i} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
            <Bloque className="h-4 w-36" />
            {Array.from({ length: renglones }, (_, j) => (
              <Bloque key={j} className={`h-10 ${j === renglones - 1 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">{etiqueta}…</span>
    </div>
  );
}
