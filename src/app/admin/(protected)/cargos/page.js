import { hoyArgentina } from "@/lib/avisos/hoy";
import { Suspense } from "react";
import { EsqueletoTabla } from "../esqueleto";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { leerTodo } from "@/lib/supabase/leer-todo";
import { crearCargoManual } from "./actions";
import FiltrosCargos from "./filtros";
import SelectorPorPagina from "./selector-por-pagina";
import PaginacionFooter from "./paginacion-footer";
import AsignarCargoForm from "./asignar-cargo-form";
import CancelarCargosForm from "./cancelar-cargos-form";
import { formatoMoneda } from "./utils";
import { iniciales, colorPara } from "../miembros/avatar";

const hoy = () => hoyArgentina();

async function Contenido({ searchParams }) {
  const params = await searchParams;
  const valoresFiltro = {
    miembro: params?.miembro ?? "",
    // Por defecto se muestran solo los activos, para no ensuciar el
    // listado con cargos cancelados (p.ej. por errores de asignación).
    estado: params?.estado ?? "activo",
  };
  const hayFiltros = Boolean(valoresFiltro.miembro) || valoresFiltro.estado !== "activo";

  const porPagina = params?.porPagina ?? "25";
  const paginaParam = Number(params?.pagina ?? "1");

  const supabase = await createClient();

  const { data: ramas } = await supabase.from("ramas").select("*").order("nombre");
  const { data: familias } = await supabase
    .from("familias")
    .select("*")
    .order("nombre");
  const { data: productos } = await supabase
    .from("productos")
    .select("*")
    .eq("activo", true)
    .order("nombre");
  const { data: miembros } = await supabase
    .from("miembros")
    .select("id, nombre, apellido")
    .eq("activo", true)
    .order("apellido");

  let miembroIds = null;
  if (valoresFiltro.miembro) {
    const { data: coincidencias } = await supabase
      .from("miembros")
      .select("id")
      .or(
        `nombre.ilike.%${valoresFiltro.miembro}%,apellido.ilike.%${valoresFiltro.miembro}%`
      );
    miembroIds = (coincidencias ?? []).map((m) => m.id);
    if (miembroIds.length === 0) miembroIds = ["00000000-0000-0000-0000-000000000000"];
  }

  const { data: cargos } = await leerTodo(() => {
    let consulta = supabase
      .from("cargos")
      .select("*, miembros(id, nombre, apellido, rama_id)")
      .order("fecha", { ascending: false })
      .order("id");
    if (miembroIds) consulta = consulta.in("miembro_id", miembroIds);
    if (valoresFiltro.estado && valoresFiltro.estado !== "todos") {
      consulta = consulta.eq("estado", valoresFiltro.estado);
    }
    return consulta;
  });

  const totalCargos = (cargos ?? []).length;
  const totalPaginas =
    porPagina === "todos" ? 1 : Math.max(1, Math.ceil(totalCargos / Number(porPagina)));
  const paginaActual = Math.min(Math.max(paginaParam, 1), totalPaginas);
  const cargosPagina =
    porPagina === "todos"
      ? cargos ?? []
      : (cargos ?? []).slice(
          (paginaActual - 1) * Number(porPagina),
          paginaActual * Number(porPagina)
        );

  const sinDatos = (ramas ?? []).length === 0 || (productos ?? []).length === 0;

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-2xl font-bold">Cargos</h1>

      {sinDatos && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
          Necesitás al menos una rama y un concepto activo para poder cargar cobros.
        </p>
      )}

      {!sinDatos && (
        <p className="text-sm text-slate-500 -mt-4">
          Si elegís un concepto marcado &quot;en N cuotas&quot;, se generan N
          cargos automáticamente (uno por mes, empezando en la fecha que
          indiques) en vez de un solo cargo.
        </p>
      )}

      {!sinDatos && (
        <AsignarCargoForm
          familias={familias ?? []}
          ramas={ramas ?? []}
          miembros={miembros ?? []}
          productos={productos ?? []}
        />
      )}

      {!sinDatos && (
        <CancelarCargosForm
          familias={familias ?? []}
          ramas={ramas ?? []}
          miembros={miembros ?? []}
          productos={productos ?? []}
        />
      )}

      <section className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="font-bold mb-1">Cargo manual (concepto libre)</h2>
        <p className="text-sm text-slate-500 mb-3">
          La fecha es también el vencimiento: desde el día siguiente figura vencido. Un importe
          negativo es dinero a favor y descuenta lo más viejo.
        </p>
        <form
          action={crearCargoManual}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <select name="miembro_id" required defaultValue="" className="border border-slate-200 rounded-xl px-4 py-2.5 sm:col-span-2">
            <option value="" disabled>Miembro...</option>
            {(miembros ?? []).map((m) => (
              <option key={m.id} value={m.id}>{m.apellido}, {m.nombre}</option>
            ))}
          </select>
          <input name="concepto" required placeholder="Concepto" className="border border-slate-200 rounded-xl px-4 py-2.5" />
          <input name="importe" type="number" step="0.01" required placeholder="Importe (puede ser negativo)" className="border border-slate-200 rounded-xl px-4 py-2.5" />
          <input type="date" name="fecha" required defaultValue={hoy()} className="border border-slate-200 rounded-xl px-4 py-2.5 sm:col-span-2" />
          <button type="submit" className="sm:col-span-2 bg-sky-600 text-white rounded-full py-2.5 font-bold">
            Cargar
          </button>
        </form>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
          <h2 className="font-bold">Cargos</h2>
          <div className="flex items-center gap-3">
            {hayFiltros && (
              <Link
                href="/admin/cargos"
                className="text-sm text-slate-500 font-semibold"
              >
                Limpiar filtros
              </Link>
            )}
            <SelectorPorPagina valores={valoresFiltro} porPagina={porPagina} />
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b">
                <th className="p-3 font-bold">Miembro</th>
                <th className="p-3 font-bold">Concepto</th>
                <th className="p-3 font-bold">Importe</th>
                <th className="p-3 font-bold">Fecha</th>
                <th className="p-3 font-bold">Vencimiento</th>
                <th className="p-3 font-bold">Estado</th>
                <th className="p-3"></th>
              </tr>
              <FiltrosCargos valores={valoresFiltro} porPagina={porPagina} />
            </thead>
            <tbody>
              {cargosPagina.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="p-3">
                    <Link
                      href={`/admin/cargos/${c.id}`}
                      className="flex items-center gap-3"
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0 ${colorPara(c.miembros?.rama_id)}`}
                      >
                        {iniciales(c.miembros?.nombre, c.miembros?.apellido)}
                      </span>
                      <span className="font-medium text-slate-900">
                        {c.miembros?.apellido}, {c.miembros?.nombre}
                      </span>
                    </Link>
                  </td>
                  <td className="p-3 text-slate-600">
                    {c.concepto}
                    {c.porcentaje_aplicado != null && (
                      <span className="block text-xs text-amber-700">
                        {c.porcentaje_aplicado}% aplicado
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-semibold">{formatoMoneda(c.importe)}</td>
                  <td className="p-3 text-slate-600">{c.fecha}</td>
                  <td className="p-3 text-slate-600">{c.fecha_vencimiento ?? "—"}</td>
                  <td className="p-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        c.estado === "cancelado"
                          ? "bg-slate-200 text-slate-600"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {c.estado === "cancelado" ? "Cancelado" : "Activo"}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/admin/cargos/${c.id}`}
                      className="text-sky-600 hover:underline text-sm"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalCargos === 0 && (
            <p className="text-slate-500 text-sm p-4">
              No hay cargos para este filtro.
            </p>
          )}
          {totalCargos > 0 && (
            <PaginacionFooter
              valores={valoresFiltro}
              porPagina={porPagina}
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              total={totalCargos}
              cantidadEnPagina={cargosPagina.length}
            />
          )}
        </div>
      </section>
    </div>
  );
}

// El esqueleto va acá y no en un loading.js: así no aparece por un instante
// al entrar a las pantallas que cuelgan de esta.
export default function CargosPage(props) {
  return (
    <Suspense fallback={<EsqueletoTabla titulo="Cargos" ancho="max-w-4xl" />}>
      <Contenido {...props} />
    </Suspense>
  );
}
