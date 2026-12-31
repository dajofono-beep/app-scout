import Link from "next/link";
import { estadoDe, fechaSugerencia, paginar, TEMAS, textoTema } from "@/lib/sugerencias";
import { leerTodo } from "@/lib/supabase/leer-todo";
import { exigirAdmin } from "@/lib/supabase/require-admin";
import InterruptorSeccion from "../interruptor-seccion";
import { cambiarSeccion } from "./actions";
import Borrar from "./borrar";
import Responder from "./responder";

const ESTADOS = {
  nueva: { texto: "Nueva", clase: "bg-rose-100 text-rose-800" },
  leida: { texto: "Leída", clase: "bg-sky-50 text-sky-700" },
  respondida: { texto: "Respondida", clase: "bg-green-100 text-green-800" },
};

function Filtro({ titulo, campo, opciones, valores }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold text-slate-500 w-14">{titulo}</span>
      {[["", "Todos"], ...opciones].map(([valor, texto]) => {
        const params = new URLSearchParams(
          Object.entries({ ...valores, [campo]: valor }).filter(([, v]) => v)
        ).toString();
        return (
          <Link
            key={valor}
            href={params ? `/admin/sugerencias?${params}` : "/admin/sugerencias"}
            prefetch={false}
            aria-current={valores[campo] === valor ? "true" : undefined}
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              valores[campo] === valor ? "bg-sky-600 text-white" : "bg-white text-slate-600 shadow-sm"
            }`}
          >
            {texto}
          </Link>
        );
      })}
    </div>
  );
}

// Los filtros no llevan "pagina": al cambiarlos se vuelve a la primera.
function Paginas({ pagina, paginas, total, valores }) {
  const enlace = (n, texto) => {
    const clase = "rounded-lg border border-slate-200 px-3 py-1.5 font-semibold";
    if (n < 1 || n > paginas) return <span aria-disabled="true" className={`${clase} opacity-40`}>{texto}</span>;
    const params = new URLSearchParams(
      Object.entries({ ...valores, pagina: n > 1 ? String(n) : "" }).filter(([, v]) => v)
    ).toString();
    return (
      <Link
        href={params ? `/admin/sugerencias?${params}` : "/admin/sugerencias"}
        prefetch={false}
        className={clase}
      >
        {texto}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Páginas"
      className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl shadow-sm p-4 text-sm text-slate-600"
    >
      <p>{total} sugerencias</p>
      <div className="flex items-center gap-2">
        {enlace(pagina - 1, "Anterior")}
        <span className="font-semibold">
          Página {pagina} de {paginas}
        </span>
        {enlace(pagina + 1, "Siguiente")}
      </div>
    </nav>
  );
}

export default async function SugerenciasPage({ searchParams }) {
  const params = await searchParams;
  const valores = { tema: params?.tema ?? "", estado: params?.estado ?? "" };
  const { supabase } = await exigirAdmin();

  const [{ data, error }, { data: config }] = await Promise.all([
    leerTodo(() =>
      supabase
        .from("sugerencias")
        .select("*, miembros(nombre, apellido, ramas(nombre))")
        .order("created_at", { ascending: false })
        .order("id")
    ),
    supabase.from("configuracion").select("*").eq("id", 1).maybeSingle(),
  ]);

  const lista = (data ?? []).filter(
    (s) =>
      (!valores.tema || s.tema === valores.tema) &&
      (!valores.estado || estadoDe(s) === valores.estado)
  );
  const { pagina, paginas, items } = paginar(lista, params?.pagina);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Sugerencias</h1>

      <InterruptorSeccion
        visible={config?.sugerencias_visible ?? false}
        accion={cambiarSeccion}
        descripcionEncendida="Las familias pueden enviar sugerencias desde Mi Cuenta."
        descripcionApagada="Las familias no ven la sección. Encendela para mostrarla en Mi Cuenta."
      />

      {error ? (
        <p className="bg-white rounded-2xl shadow-sm p-4 text-sm font-semibold text-red-600">
          No se pudieron leer las sugerencias. Falta instalar la sección en la base de datos
          (migración 046) o hubo un problema de conexión.
        </p>
      ) : (
        <>
          <div className="space-y-2">
            <Filtro titulo="Tema" campo="tema" valores={valores} opciones={TEMAS.map((t) => [t.id, t.texto])} />
            <Filtro
              titulo="Estado"
              campo="estado"
              valores={valores}
              opciones={Object.entries(ESTADOS).map(([id, e]) => [id, e.texto])}
            />
          </div>

          <ul className="space-y-3">
            {items.map((s) => {
              const estado = ESTADOS[estadoDe(s)];
              return (
                <li key={s.id} className="bg-white rounded-2xl shadow-sm p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/miembros/${s.miembro_id}`}
                        prefetch={false}
                        className="font-bold text-slate-800 hover:underline"
                      >
                        {s.miembros?.apellido}, {s.miembros?.nombre}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {[s.miembros?.ramas?.nombre, textoTema(s.tema), fechaSugerencia(s.created_at)]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className={`shrink-0 text-xs px-2 py-1 rounded-full ${estado.clase}`}>
                      {estado.texto}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap break-words">{s.texto}</p>
                  <Responder id={s.id} respuesta={s.respuesta} leida={Boolean(s.leida_at)} />
                  <Borrar id={s.id} de={`${s.miembros?.nombre} ${s.miembros?.apellido}`} />
                </li>
              );
            })}
          </ul>

          {paginas > 1 && <Paginas pagina={pagina} paginas={paginas} total={lista.length} valores={valores} />}

          {lista.length === 0 && (
            <p className="bg-white rounded-2xl shadow-sm p-4 text-sm text-slate-500">
              {data.length === 0 ? "Todavía no llegó ninguna sugerencia." : "No hay sugerencias con ese filtro."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
