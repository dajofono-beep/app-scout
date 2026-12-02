import Link from "next/link";
import { ITEMS } from "../items-cuenta";
import FotoPerfilZoom from "../foto-perfil-zoom";
import LogoutButton from "../logout-button";
import IconoDesafio from "../icono-desafio";

// Marco de Mi Cuenta para las secciones con rutas propias (hoy la
// Bitácora). Se comporta como las demás secciones: barra lateral en
// escritorio; en el celular no hay barra superior (esa es solo de
// Principal) y se vuelve con la flecha. Los ítems llevan a la sección
// elegida (/mi-cuenta?tab=...).
export default function MarcoBitacora({ nombreCompleto, ramaNombre, fotoUrl, franja = null, children }) {
  const enlace = "flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-sky-600";
  const itemMenu = (item) => (
    <Link key={item.id} href={`/mi-cuenta?tab=${item.id}`} className={enlace}>
      <img src={item.icono} alt="" className="w-[17px] h-[17px] shrink-0" />
      {item.texto}
    </Link>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-sky-50 text-slate-800">
      <nav className="hidden md:flex shrink-0 bg-white border-r border-sky-100 w-56 p-4 flex-col gap-3">
        <div className="flex items-center gap-3 mb-2">
          <FotoPerfilZoom
            fotoUrl={fotoUrl}
            nombreCompleto={nombreCompleto}
            className="w-10 h-10 rounded-xl shrink-0 object-cover"
          />
          <IconoDesafio resumen={franja} className="-ml-1 mr-1 h-10 w-10" />
          <div className="min-w-0">
            <p className="break-words font-bold text-slate-800">{nombreCompleto}</p>
            <p className="text-sm text-slate-400">{ramaNombre}</p>
          </div>
        </div>

        <div className="flex flex-col gap-1 flex-1">
          {ITEMS.slice(0, 4).map(itemMenu)}
          <Link
            href="/mi-cuenta/bitacora"
            aria-current="page"
            className="flex items-center gap-2 text-sm font-semibold text-sky-600"
          >
            <img src="/bitacora/menu.svg" alt="" className="w-[17px] h-[17px] shrink-0" />
            Bitácora
          </Link>
          {ITEMS.slice(4).map(itemMenu)}
        </div>

        <div className="flex flex-col gap-2 items-start">
          <Link
            href="/mi-cuenta/perfil"
            className="flex items-center gap-2 text-xs font-semibold text-sky-600 hover:text-sky-700"
          >
            <img src="/Barra Lateral Familias/Perfil.png" alt="" className="w-4 h-4 shrink-0" />
            Perfil
          </Link>
          <LogoutButton
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 border border-slate-200 rounded-full px-3 py-1.5 hover:text-slate-700 hover:border-slate-300"
            icono="/Barra Lateral Familias/Salir.png"
            iconoClassName="w-4 h-4"
          />
        </div>
      </nav>

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <div className="mx-auto max-w-2xl">{children}</div>
      </main>
    </div>
  );
}
