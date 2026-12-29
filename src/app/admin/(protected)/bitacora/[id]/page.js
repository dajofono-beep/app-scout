import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET_PORTADAS, ES_ID } from "@/lib/bitacora/reglas";
import { desdeBase } from "@/lib/bitacora/desafio";
import TarjetaForm from "../tarjeta-form";

export default async function EditarTarjetaPage({ params, searchParams }) {
  const { id } = await params;
  const { error: avisoError } = await searchParams;
  if (!ES_ID.test(id)) notFound();
  const { supabase } = await exigirAdmin();

  const { data: tarjeta } = await supabase
    .from("bitacora_tarjetas")
    .select(
      "id, titulo, descripcion, categoria, etiquetas, destacada, visible, compartible, pdf_bytes, pdf_paginas, pdf_version, portada_ruta, " +
        "bitacora_preguntas(id, orden, enunciado, bitacora_opciones(id, orden, texto), bitacora_claves(opcion_correcta, explicacion))",
    )
    .eq("id", id)
    .maybeSingle();
  if (!tarjeta) notFound();

  let portadaUrl = null;
  if (tarjeta.portada_ruta) {
    const { data } = await createAdminClient()
      .storage.from(BUCKET_PORTADAS)
      .createSignedUrl(tarjeta.portada_ruta, 3600);
    portadaUrl = data?.signedUrl ?? null;
  }
  const { data: todas } = await supabase.from("bitacora_tarjetas").select("etiquetas");

  // Quiénes respondieron cada pregunta: define qué se puede cambiar.
  const { data: intentos } = await supabase
    .from("bitacora_intentos")
    .select("pregunta_id, miembro_id")
    .eq("tarjeta_id", id)
    .limit(5000);
  const porPregunta = [null, null, null];
  for (const p of tarjeta.bitacora_preguntas) {
    const deEsta = (intentos ?? []).filter((x) => x.pregunta_id === p.id);
    if (deEsta.length === 0 || p.orden < 1 || p.orden > 3) continue;
    porPregunta[p.orden - 1] = {
      preguntaId: p.id,
      opcionIds: [...p.bitacora_opciones].sort((a, b) => a.orden - b.orden).map((o) => o.id),
      intentos: deEsta.length,
      participantes: new Set(deEsta.map((x) => x.miembro_id)).size,
    };
  }
  const total = new Set((intentos ?? []).map((x) => x.miembro_id)).size;

  return (
    <div className="max-w-5xl">
      <Link href="/admin/bitacora" className="text-sm text-sky-600 font-semibold">
        ← Bitácora de SanMa
      </Link>
      <h1 className="text-2xl font-bold mt-2 mb-4">{tarjeta.titulo}</h1>
      {avisoError && (
        <p role="alert" className="mb-4 rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-semibold text-amber-900">{avisoError}</p>
      )}
      <TarjetaForm
        key={tarjeta.id}
        tarjeta={{
          id: tarjeta.id,
          titulo: tarjeta.titulo,
          descripcion: tarjeta.descripcion,
          categoria: tarjeta.categoria,
          etiquetas: tarjeta.etiquetas,
          destacada: tarjeta.destacada,
          visible: tarjeta.visible,
          compartible: tarjeta.compartible,
          bytes: tarjeta.pdf_bytes,
          paginas: tarjeta.pdf_paginas,
          version: tarjeta.pdf_version,
          portadaUrl,
        }}
        desafioBase={desdeBase(tarjeta.bitacora_preguntas)}
        respuestas={{ porPregunta, total }}
        etiquetasUsadas={(todas ?? []).flatMap((t) => t.etiquetas)}
      />
    </div>
  );
}
