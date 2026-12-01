import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import MarcoBitacora from "./marco";

// La tipografía viene del layout de Mi Cuenta.
export default async function BitacoraLayout({ children }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [{ data: miembro }, { data: datosPuntaje }] = await Promise.all([
    supabase.from("miembros").select("id, nombre, apellido, ramas(nombre)").eq("auth_user_id", user.id).maybeSingle(),
    supabase.rpc("bitacora_mi_puntaje"),
  ]);
  if (!miembro) redirect("/");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("foto_url")
    .eq("miembro_id", miembro.id)
    .maybeSingle();

  return (
    <MarcoBitacora
      nombreCompleto={`${miembro.apellido}, ${miembro.nombre}`}
      ramaNombre={miembro.ramas?.nombre}
      fotoUrl={perfil?.foto_url ?? null}
      franja={resumenPuntaje(datosPuntaje)}
    >
      {children}
    </MarcoBitacora>
  );
}
