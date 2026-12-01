// Puntaje de "El desafío del Libertador" a partir de lo que devuelve la base
// (bitacora_mi_puntaje, migración 041). Son funciones puras: sirven tanto en
// el servidor como en el celular. La base es la que calcula los puntos; acá
// solo se ordena para mostrarlo.
import { CATEGORIAS } from "./categorias";

export const PUNTOS_POR_PREGUNTA = 10;
export const PREGUNTAS_POR_TARJETA = 3;

// Devuelve null cuando no hay nada para mostrar: la sección apagada, o sin
// desafíos publicados ni respondidos.
export function resumenPuntaje(datos) {
  if (!datos?.activa) return null;
  const total = Number(datos.total) || 0;
  const respondio = Boolean(datos.respondio);
  if (total === 0 && !respondio) return null;

  const tarjetas = Array.isArray(datos.tarjetas) ? datos.tarjetas : [];
  const premios = new Set(Array.isArray(datos.premios) ? datos.premios : []);

  return {
    puntos: Number(datos.puntos) || 0,
    total,
    respondio,
    insignias: CATEGORIAS.map((c) => {
      const deLaCategoria = tarjetas.filter((t) => t.categoria === c.id);
      return {
        id: c.id,
        nombre: c.nombre,
        icono: c.icono,
        obtenida: premios.has(c.id),
        tarjetas: deLaCategoria.length,
        completas: deLaCategoria.filter((t) => t.resueltas === PREGUNTAS_POR_TARJETA).length,
      };
    }),
  };
}

export const textoPuntaje = (r) => (r.respondio ? `${r.puntos} de ${r.total} pts` : "Sumá puntos");

// Para lectores de pantalla.
export function descripcionPuntaje(r) {
  const logradas = r.insignias.filter((i) => i.obtenida).map((i) => i.nombre);
  const insignias = logradas.length
    ? `Insignias obtenidas: ${logradas.join(", ")}.`
    : "Todavía no obtuviste insignias.";
  return `El desafío del Libertador. ${
    r.respondio ? `${r.puntos} de ${r.total} puntos.` : "Todavía no sumaste puntos."
  } ${insignias}`;
}

// Cuántos desafíos hay en una categoría y cuántos completó el participante.
export function avanceDeCategoria(datos, categoria) {
  const tarjetas = (datos?.tarjetas ?? []).filter((t) => t.categoria === categoria);
  return {
    tarjetas: tarjetas.length,
    completas: tarjetas.filter((t) => t.resueltas === PREGUNTAS_POR_TARJETA).length,
    puntos: tarjetas.reduce((s, t) => s + (t.puntos || 0), 0),
    total: tarjetas.length * PREGUNTAS_POR_TARJETA * PUNTOS_POR_PREGUNTA,
  };
}

// Estado de una tarjeta para mostrar en los listados.
export function estadoDeTarjeta(datos, id) {
  const t = (datos?.tarjetas ?? []).find((x) => x.id === id);
  if (!t) return null; // Sin desafío.
  return {
    puntos: t.puntos,
    completa: t.resueltas === PREGUNTAS_POR_TARJETA,
    empezada: t.resueltas > 0 || t.para_reintentar > 0 || t.para_manana > 0,
  };
}
