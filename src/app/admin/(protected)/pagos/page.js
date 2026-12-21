import { Suspense } from "react";
import { EsqueletoTabla } from "../esqueleto";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { leerPagos } from "./consulta";
import TablaPagos from "./tabla-pagos";
import SelectorPorPagina from "./selector-por-pagina";

async function Contenido({ searchParams }) {
  const params = await searchParams;
  const valores = {
    miembro: params?.miembro ?? "",
    estado: params?.estado ?? "",
  };
  const hayFiltros = Object.values(valores).some(Boolean);
  // La exportación respeta los filtros, pero trae todos los resultados, no solo la página.
  const consultaFiltros = new URLSearchParams(
    Object.entries(valores).filter(([, v]) => v)
  ).toString();

  const porPagina = params?.porPagina ?? "25";
  const paginaParam = Number(params?.pagina ?? "1");

  const supabase = await createClient();

  const { data: pagos } = await leerPagos(supabase, valores);

  const total = (pagos ?? []).length;
  const totalPaginas =
    porPagina === "todos" ? 1 : Math.max(1, Math.ceil(total / Number(porPagina)));
  const paginaActual = Math.min(Math.max(paginaParam, 1), totalPaginas);
  const pagosPagina =
    porPagina === "todos"
      ? pagos ?? []
      : (pagos ?? []).slice(
          (paginaActual - 1) * Number(porPagina),
          paginaActual * Number(porPagina)
        );

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Pagos</h1>
        <div className="flex items-center gap-3">
          {hayFiltros && (
            <Link href="/admin/pagos" className="text-sm text-slate-500 font-semibold">
              Limpiar filtros
            </Link>
          )}
          <SelectorPorPagina valores={valores} porPagina={porPagina} />
          <a
            href={`/admin/pagos/exportar${consultaFiltros ? `?${consultaFiltros}` : ""}`}
            className="bg-sky-600 text-white rounded-full px-4 py-2 text-sm font-bold"
          >
            Exportar a Excel
          </a>
        </div>
      </div>

      <TablaPagos
        pagos={pagosPagina}
        valores={valores}
        porPagina={porPagina}
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        total={total}
      />
    </div>
  );
}

// El esqueleto va acá y no en un loading.js: así no aparece por un instante
// al entrar a las pantallas que cuelgan de esta.
export default function PagosPage(props) {
  return (
    <Suspense fallback={<EsqueletoTabla titulo="Pagos" ancho="max-w-5xl" filas={10} />}>
      <Contenido {...props} />
    </Suspense>
  );
}
