import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TarjetaForm from "../tarjeta-form";

export default async function NuevaTarjetaPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("bitacora_tarjetas").select("etiquetas");

  return (
    <div className="max-w-5xl">
      <Link href="/admin/bitacora" className="text-sm text-sky-600 font-semibold">
        ← Bitácora de SanMa
      </Link>
      <h1 className="text-2xl font-bold mt-2 mb-4">Nueva tarjeta</h1>
      <TarjetaForm etiquetasUsadas={(data ?? []).flatMap((t) => t.etiquetas)} />
    </div>
  );
}
