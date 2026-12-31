import { redirect } from "next/navigation";
import { clienteDeLaVisita, miembroActual } from "@/lib/bitacora/familia";
import { resumenPuntaje } from "@/lib/bitacora/puntaje";
import MarcoBitacora from "./marco";

// La tipografía viene del layout de Mi Cuenta.
export default async function BitacoraLayout({ children }) {
  const supabase = await clienteDeLaVisita();
  const [miembro, { data: datosPuntaje }, { data: config }] = await Promise.all([
    miembroActual(),
    supabase.rpc("bitacora_mi_puntaje"),
    supabase.from("configuracion").select("*").eq("id", 1).maybeSingle(),
  ]);
  if (!miembro) redirect("/");

  return (
    <MarcoBitacora
      nombreCompleto={`${miembro.apellido}, ${miembro.nombre}`}
      ramaNombre={miembro.ramas?.nombre}
      fotoUrl={miembro.perfiles?.foto_url ?? null}
      franja={resumenPuntaje(datosPuntaje)}
      sugerenciasVisible={config?.sugerencias_visible ?? false}
    >
      {children}
    </MarcoBitacora>
  );
}
