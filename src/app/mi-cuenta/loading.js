// Esqueleto de Principal mientras se arma la pantalla: mismo marco que
// CuentaNav (barra lateral en escritorio, barra superior en el celular) y
// tarjetas grises donde van el saldo y los movimientos, para que no haya
// un salto cuando llegan los datos. Perfil y el detalle de una encuesta
// tienen su propio esqueleto (esqueleto-seccion.js).
import { FONDO_MENU } from "./items-cuenta";

function Bloque({ className = "" }) {
  return <div className={`rounded-lg bg-slate-200/70 ${className}`} />;
}

export default function CargandoMiCuenta() {
  return (
    <div
      role="status"
      aria-label="Cargando tu cuenta"
      className="min-h-screen flex flex-col md:flex-row bg-sky-50"
    >
      {/* Celular: barra superior */}
      <div className="md:hidden bg-white border-b border-sky-100">
        <div className="flex items-center justify-between p-4 animate-pulse motion-reduce:animate-none">
          <Bloque className="h-9 w-9" />
          <div className="flex items-center gap-3">
            <div className="space-y-2">
              <Bloque className="h-4 w-32 ml-auto" />
              <Bloque className="h-3 w-16 ml-auto" />
            </div>
            <Bloque className="h-10 w-10 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Escritorio: barra lateral */}
      <div
        style={FONDO_MENU}
        className="hidden md:flex shrink-0 w-56 flex-col gap-[18px] border-r border-sky-100 p-4 animate-pulse motion-reduce:animate-none"
      >
        <div className="mb-1 flex items-center gap-3">
          <Bloque className="h-10 w-10 rounded-xl" />
          <div className="space-y-2">
            <Bloque className="h-4 w-24" />
            <Bloque className="h-3 w-14" />
          </div>
        </div>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Bloque key={i} className="h-4 w-28" />
        ))}
      </div>

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <div className="mx-auto max-w-2xl space-y-4 animate-pulse motion-reduce:animate-none">
          {/* Tarjeta de saldo */}
          <div className="rounded-2xl bg-white p-5 shadow-sm space-y-4">
            <Bloque className="h-4 w-24" />
            <Bloque className="h-9 w-48" />
            <Bloque className="h-3 w-full rounded-full" />
            <div className="flex gap-3">
              <Bloque className="h-4 w-28" />
              <Bloque className="h-4 w-28" />
            </div>
          </div>

          {/* Pestañas (pagar / movimientos) */}
          <div className="rounded-2xl bg-white p-5 shadow-sm space-y-4">
            <div className="flex gap-3">
              <Bloque className="h-10 flex-1 rounded-full" />
              <Bloque className="h-10 flex-1 rounded-full" />
            </div>
            <Bloque className="h-12 w-full" />
            <Bloque className="h-12 w-full" />
            <Bloque className="h-12 w-3/4" />
          </div>
        </div>
      </main>
      <span className="sr-only">Cargando tu cuenta…</span>
    </div>
  );
}
