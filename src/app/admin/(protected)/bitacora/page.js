import { Suspense } from "react";
import { EsqueletoBitacora } from "../esqueleto";
import Link from "next/link";
import { exigirAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import { BUCKET_PORTADAS, PUNTOS_POR_TARJETA, estadoDesafio } from "@/lib/bitacora/reglas";
import Listado from "./listado";
import InterruptorSeccion from "../interruptor-seccion";
import { cambiarSeccion } from "./actions";

const AVISOS = {
  creada: "Tarjeta guardada.",
  eliminada: "Tarjeta eliminada.",
};

async function Contenido({ searchParams }) {
  const { aviso } = await searchParams;
  const { supabase } = await exigirAdmin();

  const { data, error } = await supabase
    .from("bitacora_tarjetas")
    .select(
      "id, titulo, categoria, etiquetas, destacada, visible, pdf_bytes, pdf_paginas, portada_ruta, created_at, " +
        "bitacora_preguntas(enunciado, bitacora_opciones(texto), bitacora_claves(opcion_correcta, explicacion))",
    )
    .order("created_at", { ascending: false });

  const { data: config } = await supabase
    .from("configuracion")
    .select("bitacora_visible")
    .eq("id", 1)
    .maybeSingle();

  // El mismo orden que van a ver las familias: por categoría, primero las
  // destacadas y después las más nuevas.
  const posicion = (id) => CATEGORIAS.findIndex((c) => c.id === id);
  const ordenadas = (data ?? []).sort(
    (a, b) => posicion(a.categoria) - posicion(b.categoria) || Number(b.destacada) - Number(a.destacada),
  );

  const rutas = ordenadas.map((t) => t.portada_ruta).filter(Boolean);
  const portadas = {};
  if (rutas.length > 0) {
    const { data: enlaces } = await createAdminClient().storage.from(BUCKET_PORTADAS).createSignedUrls(rutas, 3600);
    for (const e of enlaces ?? []) if (e.signedUrl) portadas[e.path] = e.signedUrl;
  }

  const tarjetas = ordenadas.map((t) => ({
    id: t.id,
    titulo: t.titulo,
    categoria: t.categoria,
    etiquetas: t.etiquetas,
    destacada: t.destacada,
    visible: t.visible,
    bytes: t.pdf_bytes,
    paginas: t.pdf_paginas,
    portada: portadas[t.portada_ruta] ?? null,
    desafio: estadoDesafio(t.bitacora_preguntas),
  }));

  const enJuego = tarjetas.filter((t) => t.visible && t.desafio === "listo").length * PUNTOS_POR_TARJETA;
  const resumen = [
    [tarjetas.length, tarjetas.length === 1 ? "tarjeta" : "tarjetas"],
    [tarjetas.filter((t) => t.destacada).length, "destacadas"],
    [tarjetas.filter((t) => !t.visible).length, "ocultas"],
    [tarjetas.filter((t) => t.desafio !== "listo").length, "sin desafío listo"],
  ];

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Bitácora de SanMa</h1>
        <Link href="/admin/bitacora/nueva" className="bg-sky-600 text-white rounded-full px-4 py-2 text-sm font-bold">
          + Nueva tarjeta
        </Link>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 mb-4">
        {resumen.map(([n, texto]) => (
          <span key={texto}>
            {n} {texto}
          </span>
        ))}
        <span>
          <b>{enJuego} puntos</b> en juego
        </span>
      </p>

      {AVISOS[aviso] && (
        <p role="status" className="mb-4 rounded-xl bg-green-100 text-green-900 text-sm font-semibold px-4 py-2.5">
          {AVISOS[aviso]}
        </p>
      )}

      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <Link
          href="/admin/bitacora/ranking"
          className="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-3 hover:bg-sky-50"
        >
          <img src="/Barra Lateral Familias/2D/desafio-128.png" alt="" className="h-9 w-9 shrink-0 object-contain" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Ranking del desafío</span>
            <span className="block text-xs text-slate-600">Puntos e insignias de los miembros.</span>
          </span>
          <span aria-hidden="true" className="text-xl text-sky-600">›</span>
        </Link>
        <InterruptorSeccion
          visible={config?.bitacora_visible ?? false}
          accion={cambiarSeccion}
          descripcionEncendida="Las familias ven la Bitácora en Mi Cuenta. Apagala si necesitás ocultarla."
          descripcionApagada="Las familias no ven la Bitácora. Encendela para mostrarla en Mi Cuenta."
        />
      </div>

      {error ? (
        <p className="bg-white rounded-2xl shadow-sm p-4 text-sm font-semibold text-red-600">
          No se pudieron leer las tarjetas: {error.message}
        </p>
      ) : (
        <Listado tarjetas={tarjetas} />
      )}
    </div>
  );
}

// El esqueleto va acá y no en un loading.js: así no aparece por un instante
// al entrar a las pantallas que cuelgan de esta.
export default function BitacoraPage(props) {
  return (
    <Suspense fallback={<EsqueletoBitacora />}>
      <Contenido {...props} />
    </Suspense>
  );
}
