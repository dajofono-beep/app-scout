import { leerTodo } from "@/lib/supabase/leer-todo";

// Pagos que se listan en Administración, con los filtros de la pantalla
// (miembro por nombre o apellido, y estado). Los usa el listado y la
// exportación, para que el Excel traiga exactamente lo mismo que se ve.
export async function leerPagos(supabase, { miembro = "", estado = "" } = {}) {
  let miembroIds = null;
  if (miembro) {
    const { data: coincidencias } = await supabase
      .from("miembros")
      .select("id")
      .or(`nombre.ilike.%${miembro}%,apellido.ilike.%${miembro}%`);
    miembroIds = (coincidencias ?? []).map((m) => m.id);
    if (miembroIds.length === 0) miembroIds = ["00000000-0000-0000-0000-000000000000"];
  }

  return leerTodo(() => {
    let consulta = supabase
      .from("estado_pagos")
      .select("*, miembros(id, nombre, apellido, rama_id)")
      .order("fecha_pago", { ascending: false })
      .order("id");
    if (miembroIds) consulta = consulta.in("miembro_id", miembroIds);
    if (estado) consulta = consulta.eq("estado_efectivo", estado);
    return consulta;
  });
}
