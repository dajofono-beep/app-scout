import Link from "next/link";
import { exigirAdmin } from "@/lib/supabase/require-admin";
import TransferenciaConfigForm from "./transferencia-config-form";

export default async function TransferenciaConfigPage() {
  const { supabase } = await exigirAdmin();

  const { data: config } = await supabase
    .from("medios_pago")
    .select("*")
    .eq("id", "transferencia")
    .maybeSingle();

  return (
    <div className="max-w-lg">
      <Link href="/admin/medios-pago" className="text-sm text-sky-600 font-semibold">
        ← Volver
      </Link>
      <h1 className="text-2xl font-bold mt-2 mb-2">Configurar Transferencia</h1>
      <p className="text-sm text-slate-500 mb-6">
        Estos datos <strong>los ven las familias</strong> cuando eligen pagar por
        transferencia.
      </p>

      <TransferenciaConfigForm config={config ?? {}} />
    </div>
  );
}
