import { createClient } from "@/lib/supabase/server";
import ExportarForm from "./exportar-form";

export default async function ExportarPage() {
  const supabase = await createClient();

  const { data: ramas } = await supabase.from("ramas").select("*").order("orden");

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Exportar</h1>
      <h2 className="font-bold mb-1">Saldos por rama</h2>
      <p className="text-sm text-slate-500 mb-3">
        Genera un Excel con la deuda, lo pagado y el saldo de cada
        participante, una hoja por rama.
      </p>

      <ExportarForm ramas={ramas ?? []} />

      <h2 className="font-bold mt-8 mb-1">Respaldo completo</h2>
      <p className="text-sm text-slate-500 mb-3">
        Descarga un ZIP con un Excel de miembros, familias, conceptos, cargos,
        pagos y saldos, más los comprobantes de pago. No modifica ningún dato.
        Puede tardar unos segundos.
      </p>
      <form
        action="/admin/exportar/completa"
        method="POST"
        className="bg-white rounded-2xl shadow-sm p-5 space-y-4"
      >
        <p className="text-sm text-amber-700">
          Contiene datos personales, también de menores, y los DNI (que son la
          contraseña inicial): guardalo en un lugar seguro y no lo compartas.
        </p>
        <button
          type="submit"
          className="w-full bg-sky-600 text-white rounded-full py-2.5 font-bold"
        >
          Descargar respaldo completo
        </button>
      </form>
    </div>
  );
}
