import { hoyArgentina } from "@/lib/avisos/hoy";
import { createAdminClient } from "@/lib/supabase/admin";
import { leerTodo } from "@/lib/supabase/leer-todo";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { FormularioCierre, FormularioDeshacer } from "./formularios";

// El cierre arma y guarda el respaldo antes de archivar.
export const maxDuration = 60;

const pesos = (n) => `${Math.round(n).toLocaleString("es-AR")}`;

const TITULO = <h1 className="text-2xl font-bold">Archivar Cierre de Año</h1>;

// El respaldo no depende del cierre: se puede descargar en cualquier momento.
const RESPALDO = (
  <section>
    <h2 className="font-bold mb-1">Respaldo completo</h2>
    <p className="text-sm text-slate-500 mb-3">
      Descarga un ZIP con un Excel de miembros, familias, conceptos, cargos, pagos, saldos y
      sugerencias, más los comprobantes de pago. No modifica ningún dato. Puede tardar unos segundos.
    </p>
    <form
      action="/admin/cierre-anio/respaldo"
      method="POST"
      className="bg-white rounded-2xl shadow-sm p-5 space-y-4"
    >
      <p className="text-sm text-amber-700">
        Contiene datos personales, también de menores, y los DNI (que son la contraseña
        inicial): guardalo en un lugar seguro y no lo compartas.
      </p>
      <button type="submit" className="w-full bg-sky-600 text-white rounded-full py-2.5 font-bold">
        Descargar respaldo completo
      </button>
    </form>
  </section>
);

export default async function CierreAnioPage() {
  await requireAdmin();
  const db = createAdminClient();
  const hoy = hoyArgentina();

  const contar = async (tabla, filtrar = (c) => c) => {
    const { count, error } = await filtrar(db.from(tabla).select("*", { count: "exact", head: true }));
    if (error) throw new Error(`No se pudo leer ${tabla}: ${error.message}`);
    return count ?? 0;
  };

  const { data: cierres, error: errorCierres } = await db
    .from("cierres")
    .select("id, nombre, cerrado_at, resumen, export_ruta, revertido_at")
    .order("cerrado_at", { ascending: false });

  if (errorCierres) {
    return (
      <div className="max-w-2xl space-y-6">
        {TITULO}
        {RESPALDO}
        <p className="bg-white rounded-2xl shadow-sm p-5 text-sm">
          Falta instalar el cierre de año en la base de datos (migración 045).
        </p>
      </div>
    );
  }

  // Aparte: sin la migración 046 la tabla no existe y la pantalla igual abre.
  const { count: sugerencias } = await db.from("sugerencias").select("id", { count: "exact", head: true });

  const [miembros, familias, conceptos, cargos, pagos, mensajes, encuestas, pendientes, porVencer, saldos] =
    await Promise.all([
      contar("miembros"),
      contar("familias"),
      contar("productos"),
      contar("cargos"),
      contar("pagos"),
      contar("mensajes"),
      contar("encuestas"),
      contar("estado_pagos", (c) => c.eq("estado_efectivo", "pendiente")),
      contar("cargos", (c) => c.eq("estado", "activo").or(`fecha.gt.${hoy},fecha_vencimiento.gte.${hoy}`)),
      leerTodo(() => db.from("saldos_miembros").select("miembro_id, saldo").order("miembro_id")),
    ]);
  if (saldos.error) throw new Error(saldos.error.message);

  const sumar = (lista) => lista.reduce((acc, s) => acc + Number(s.saldo), 0);
  const deudas = saldos.data.filter((s) => Number(s.saldo) > 0);
  const aFavor = saldos.data.filter((s) => Number(s.saldo) < 0);

  const ultimo = cierres.find((c) => !c.revertido_at);
  const sinDatosNuevos = !miembros && !familias && !conceptos && !cargos && !pagos;
  const fechaCorta = (iso) =>
    new Date(iso).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });

  return (
    <div className="max-w-2xl space-y-6">
      {TITULO}
      {RESPALDO}

      <div>
        <h2 className="font-bold mb-1">Cierre de año</h2>
        <p className="text-sm text-slate-500">
          Guarda un respaldo, archiva los datos del año y deja la app limpia para cargar el
          siguiente. Se archivan miembros, familias, conceptos, cargos, pagos, mensajes,
          encuestas, sugerencias, fechas importantes ya pasadas y el progreso de la Bitácora. Se mantienen
          las ramas, los descuentos, los administradores, los medios de pago, la configuración
          y el contenido de la Bitácora.
        </p>
      </div>

      {miembros > 0 ? (
        <>
          <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="font-bold mb-3">Lo que se va a archivar</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {[
                ["Miembros", miembros],
                ["Familias", familias],
                ["Conceptos", conceptos],
                ["Cargos", cargos],
                ["Pagos", pagos],
                ["Mensajes", mensajes],
                ["Encuestas", encuestas],
                ["Sugerencias", sugerencias ?? 0],
              ].map(([titulo, valor]) => (
                <div key={titulo}>
                  <dt className="text-slate-400">{titulo}</dt>
                  <dd className="text-xl font-bold">{valor}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm mt-4">
              <strong>Deudas:</strong> {pesos(sumar(deudas))} de {deudas.length} miembro(s).{" "}
              <strong>Saldos a favor:</strong> {pesos(-sumar(aFavor))} de {aFavor.length}.
            </p>
            <p className="text-sm text-slate-500 mt-1">
              No pasan solos al año nuevo: cargalos como Cargo manual, usando la hoja Saldos del
              respaldo.
            </p>
          </section>

          {(porVencer > 0 || pendientes > 0) && (
            <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm space-y-1">
              <h2 className="font-bold">Antes de cerrar, revisá</h2>
              {porVencer > 0 && <p>Hay {porVencer} cargo(s) que todavía no vencieron.</p>}
              {pendientes > 0 && <p>Hay {pendientes} pago(s) pendientes de acreditar.</p>}
            </section>
          )}

          <FormularioCierre anio={hoy.slice(0, 4)} />
        </>
      ) : (
        <p className="bg-white rounded-2xl shadow-sm p-5 text-sm">
          No hay miembros cargados: no hay nada para cerrar.
        </p>
      )}

      {cierres.length > 0 && (
        <section>
          <h2 className="font-bold mb-3">Años cerrados</h2>
          <ul className="space-y-3">
            {cierres.map((c) => (
              <li key={c.id} className="bg-white rounded-2xl shadow-sm p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">
                      {c.nombre}
                      {c.revertido_at && <span className="text-slate-400 font-normal"> · deshecho</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      Cerrado el {fechaCorta(c.cerrado_at)} · {c.resumen.miembros ?? 0} miembros ·{" "}
                      {c.resumen.cargos ?? 0} cargos · {c.resumen.pagos ?? 0} pagos
                    </p>
                  </div>
                  {c.export_ruta && (
                    <a
                      href={`/admin/cierre-anio/${c.id}/descargar`}
                      className="text-sm font-bold text-sky-700 underline"
                    >
                      Descargar respaldo
                    </a>
                  )}
                </div>
                {c.id === ultimo?.id &&
                  (sinDatosNuevos ? (
                    <FormularioDeshacer cierreId={c.id} />
                  ) : (
                    <p className="text-xs text-slate-400 mt-2">
                      Ya hay datos del año nuevo: este cierre no se puede deshacer.
                    </p>
                  ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
