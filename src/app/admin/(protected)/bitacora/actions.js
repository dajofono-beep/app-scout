"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { CATEGORIAS } from "@/lib/bitacora/categorias";
import {
  BUCKET_PDF, BUCKET_PORTADAS, ES_ID, MAX_BYTES_PDF, MAX_BYTES_PORTADA, MAX_DESCRIPCION,
  MAX_ETIQUETA, MAX_ETIQUETAS, MAX_PAGINAS, MAX_TEXTO_BUSQUEDA, MAX_TITULO, RUTA_PDF, RUTA_PORTADA,
} from "@/lib/bitacora/reglas";

// Todas las acciones comprueban el rol y devuelven { ok, error }: en
// producción Next.js oculta el mensaje de un error lanzado, y motivos como
// "no se puede mostrar un desafío incompleto" tienen que llegar a la pantalla.
async function conPermiso(accion) {
  try {
    const sesion = await requireAdmin();
    return { ok: true, ...(await accion(sesion)) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

function exigirId(id) {
  if (typeof id !== "string" || !ES_ID.test(id)) throw new Error("Tarjeta no válida");
  return id;
}

function refrescar(id) {
  revalidatePath("/admin/bitacora");
  if (id) revalidatePath(`/admin/bitacora/${id}`);
}

// Borra archivos solo si ninguna tarjeta los usa.
async function borrarSinUso(admin, { pdf, portada }) {
  for (const [bucket, columna, ruta] of [
    [BUCKET_PDF, "pdf_ruta", pdf],
    [BUCKET_PORTADAS, "portada_ruta", portada],
  ]) {
    if (!ruta) continue;
    const { count, error } = await admin
      .from("bitacora_tarjetas")
      .select("id", { count: "exact", head: true })
      .eq(columna, ruta);
    if (!error && count === 0) await admin.storage.from(bucket).remove([ruta]);
  }
}

// Los archivos van directo del navegador a Supabase (no pasan por Vercel, que
// limita el tamaño). Acá el servidor elige el nombre y da un permiso de un
// solo uso.
export async function prepararSubida({ conPdf, extensionPortada }) {
  return conPermiso(async () => {
    const admin = createAdminClient();
    const permiso = async (bucket, ruta) => {
      const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(ruta);
      if (error) throw new Error("No se pudo preparar la subida: " + error.message);
      return { ruta, token: data.token };
    };
    if (extensionPortada && !["webp", "jpg"].includes(extensionPortada)) {
      throw new Error("Formato de portada no válido");
    }
    return {
      pdf: conPdf ? await permiso(BUCKET_PDF, `${randomUUID()}.pdf`) : null,
      portada: extensionPortada
        ? await permiso(BUCKET_PORTADAS, `${randomUUID()}.${extensionPortada}`)
        : null,
    };
  });
}

// Si una subida queda a medias, se borra lo que haya llegado.
export async function descartarSubida({ pdf, portada }) {
  return conPermiso(async () => {
    await borrarSinUso(createAdminClient(), {
      pdf: RUTA_PDF.test(pdf ?? "") ? pdf : null,
      portada: RUTA_PORTADA.test(portada ?? "") ? portada : null,
    });
    return {};
  });
}

// Lo que dice el navegador no alcanza: se comprueba en el depósito que el
// archivo exista, cuánto pesa y que empiece como un PDF.
async function comprobarPdf(admin, ruta) {
  if (!RUTA_PDF.test(ruta ?? "")) throw new Error("Documento no válido");
  const { data: info, error } = await admin.storage.from(BUCKET_PDF).info(ruta);
  if (error) throw new Error("El documento no llegó a subirse. Probá de nuevo.");
  if (!info.size || info.size > MAX_BYTES_PDF) throw new Error("El PDF supera los 10 MB");
  const { data: enlace, error: errorEnlace } = await admin.storage.from(BUCKET_PDF).createSignedUrl(ruta, 60);
  if (errorEnlace) throw new Error("No se pudo revisar el documento");
  const inicio = await fetch(enlace.signedUrl, { headers: { Range: "bytes=0-4" }, cache: "no-store" });
  const cabecera = new TextDecoder().decode((await inicio.arrayBuffer()).slice(0, 5));
  if (!inicio.ok || cabecera !== "%PDF-") throw new Error("El archivo no es un PDF válido");
  return info.size;
}

async function comprobarPortada(admin, ruta) {
  if (!RUTA_PORTADA.test(ruta ?? "")) throw new Error("Portada no válida");
  const { data: info, error } = await admin.storage.from(BUCKET_PORTADAS).info(ruta);
  if (error) throw new Error("La imagen de la tarjeta no llegó a subirse. Probá de nuevo.");
  if (!info.size || info.size > MAX_BYTES_PORTADA) throw new Error("La imagen de la tarjeta supera 1 MB");
}

function leerCampos(datos) {
  const titulo = String(datos.titulo ?? "").trim();
  const descripcion = String(datos.descripcion ?? "").trim();
  if (!titulo) throw new Error("El título es obligatorio");
  if (titulo.length > MAX_TITULO) throw new Error(`El título admite hasta ${MAX_TITULO} caracteres`);
  if (!CATEGORIAS.some((c) => c.id === datos.categoria)) throw new Error("Elegí una categoría");
  if (!descripcion) throw new Error("La descripción es obligatoria");
  if (descripcion.length > MAX_DESCRIPCION) {
    throw new Error(`La descripción admite hasta ${MAX_DESCRIPCION} caracteres`);
  }
  const etiquetas = [...new Set(
    (Array.isArray(datos.etiquetas) ? datos.etiquetas : [])
      .map((e) => String(e).trim())
      .filter(Boolean),
  )];
  if (etiquetas.length > MAX_ETIQUETAS) throw new Error(`Hasta ${MAX_ETIQUETAS} etiquetas`);
  if (etiquetas.some((e) => e.length > MAX_ETIQUETA)) {
    throw new Error(`Cada etiqueta admite hasta ${MAX_ETIQUETA} caracteres`);
  }
  return {
    titulo,
    descripcion,
    categoria: datos.categoria,
    etiquetas,
    destacada: datos.destacada === true,
    visible: datos.visible === true,
    compartible: datos.compartible === true,
  };
}

export async function guardarTarjeta(datos) {
  return conPermiso(async ({ supabase }) => {
    const admin = createAdminClient();
    const subidos = {
      pdf: RUTA_PDF.test(datos.pdf?.ruta ?? "") ? datos.pdf.ruta : null,
      portada: RUTA_PORTADA.test(datos.portada ?? "") ? datos.portada : null,
    };
    try {
      const id = datos.id ? exigirId(datos.id) : null;
      const fila = leerCampos(datos);

      if (datos.pdf) {
        const paginas = Number(datos.pdf.paginas);
        if (!Number.isInteger(paginas) || paginas < 1 || paginas > MAX_PAGINAS) {
          throw new Error("Cantidad de páginas no válida");
        }
        fila.pdf_bytes = await comprobarPdf(admin, datos.pdf.ruta);
        fila.pdf_ruta = datos.pdf.ruta;
        fila.pdf_paginas = paginas;
        fila.texto_busqueda = String(datos.pdf.texto ?? "").slice(0, MAX_TEXTO_BUSQUEDA);
      } else if (!id) {
        throw new Error("Falta el documento PDF");
      }
      if (datos.portada) {
        await comprobarPortada(admin, datos.portada);
        fila.portada_ruta = datos.portada;
      }

      if (!id) {
        const { data, error } = await supabase.from("bitacora_tarjetas").insert(fila).select("id").single();
        if (error) throw new Error(error.message);
        refrescar();
        return { id: data.id };
      }

      const { data: anterior, error: errorAnterior } = await supabase
        .from("bitacora_tarjetas")
        .select("pdf_ruta, portada_ruta")
        .eq("id", id)
        .maybeSingle();
      if (errorAnterior || !anterior) throw new Error("La tarjeta ya no existe");

      const { error } = await supabase.from("bitacora_tarjetas").update(fila).eq("id", id);
      if (error) throw new Error(error.message);

      // Recién con la tarjeta guardada se borran los archivos reemplazados.
      await borrarSinUso(admin, {
        pdf: fila.pdf_ruta ? anterior.pdf_ruta : null,
        portada: fila.portada_ruta ? anterior.portada_ruta : null,
      });
      refrescar(id);
      return { id };
    } catch (error) {
      await borrarSinUso(admin, subidos);
      throw error;
    }
  });
}

// Cambios rápidos desde el listado.
export async function cambiarTarjeta(id, cambio) {
  return conPermiso(async ({ supabase }) => {
    const fila = {};
    if (typeof cambio?.visible === "boolean") fila.visible = cambio.visible;
    if (typeof cambio?.destacada === "boolean") fila.destacada = cambio.destacada;
    if (Object.keys(fila).length === 0) throw new Error("No hay nada para cambiar");
    const { data, error } = await supabase
      .from("bitacora_tarjetas")
      .update(fila)
      .eq("id", exigirId(id))
      .select("id");
    if (error) throw new Error(error.message);
    if (!data.length) throw new Error("La tarjeta ya no existe");
    refrescar(id);
    return {};
  });
}

export async function eliminarTarjeta(id) {
  return conPermiso(async ({ supabase }) => {
    // La base impide eliminar una tarjeta que ya tenga respuestas.
    const { data, error } = await supabase
      .from("bitacora_tarjetas")
      .delete()
      .eq("id", exigirId(id))
      .select("pdf_ruta, portada_ruta");
    if (error) throw new Error(error.message);
    if (!data.length) throw new Error("La tarjeta ya no existe");
    await borrarSinUso(createAdminClient(), { pdf: data[0].pdf_ruta, portada: data[0].portada_ruta });
    refrescar();
    return {};
  });
}

export async function cambiarSeccion(visible) {
  return conPermiso(async ({ supabase }) => {
    const { error } = await supabase
      .from("configuracion")
      .update({ bitacora_visible: visible === true })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    refrescar();
    return {};
  });
}

// ---------------------------------------------------------------------------
// Desafíos (etapa 5). La base comprueba que sea administrador y que el
// desafío cumpla las reglas (migraciones 041 y 042); acá se arma el pedido y
// se traducen los errores a un mensaje que se pueda leer.
// ---------------------------------------------------------------------------
function mensajeDeLaBase(error) {
  // PGRST202: la función todavía no existe en la base.
  if (error.code === "PGRST202") return "Falta ejecutar la migración 042 en Supabase para poder guardar desafíos.";
  return error.message;
}

export async function guardarDesafio(tarjetaId, preguntas) {
  return conPermiso(async ({ supabase }) => {
    if (!Array.isArray(preguntas) || preguntas.length > 3) throw new Error("Los datos del desafío no son válidos");
    const { data, error } = await supabase.rpc("bitacora_guardar_desafio", {
      p_tarjeta: exigirId(tarjetaId),
      p_preguntas: preguntas,
    });
    if (error) throw new Error(mensajeDeLaBase(error));
    refrescar(tarjetaId);
    return { estado: data?.estado ?? null };
  });
}

// Cuántos participantes ganarían puntos si esa respuesta fuera la correcta.
export async function vistaPreviaCorreccion(preguntaId, opcionId) {
  return conPermiso(async ({ supabase }) => {
    const { data, error } = await supabase.rpc("bitacora_vista_previa_correccion", {
      p_pregunta: exigirId(preguntaId),
      p_opcion: exigirId(opcionId),
    });
    if (error) throw new Error(mensajeDeLaBase(error));
    return { participantes: data.participantes, puntos: data.puntos };
  });
}

// Cambia la correcta y suma puntos a quienes la habían elegido. No quita nada.
export async function corregirClave(tarjetaId, preguntaId, opcionId, explicacion) {
  return conPermiso(async ({ supabase }) => {
    const { data, error } = await supabase.rpc("bitacora_corregir_clave", {
      p_pregunta: exigirId(preguntaId),
      p_opcion: exigirId(opcionId),
      p_explicacion: typeof explicacion === "string" ? explicacion.slice(0, 300) : null,
    });
    if (error) throw new Error(mensajeDeLaBase(error));
    refrescar(tarjetaId);
    return { participantes: data.participantes, puntos: data.puntos };
  });
}
