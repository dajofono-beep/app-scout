import Link from "next/link";
import { redirect } from "next/navigation";
import { Quicksand } from "next/font/google";
import { createClient } from "@/lib/supabase/server";

// Regreso desde Mercado Pago. Si la sesión está, sigue de largo a Mi Cuenta.
// Cuando se paga con la app de Mercado Pago, el regreso suele abrirse en otra
// ventana, sin la sesión: acá se informa el resultado en vez de mostrar el
// ingreso. "estado" es solo informativo; el pago lo registra el webhook.

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const ESTADOS = {
  aprobado: {
    titulo: "¡Pago aprobado!",
    texto: "Mercado Pago aprobó tu pago. Lo vas a ver en Movimientos.",
    marca: "✓",
    color: "bg-emerald-100 text-emerald-700",
  },
  pendiente: {
    titulo: "Pago en proceso",
    texto: "Mercado Pago todavía lo está procesando. Cuando se apruebe, aparece en Movimientos.",
    marca: "…",
    color: "bg-amber-100 text-amber-700",
  },
  rechazado: {
    titulo: "El pago no se completó",
    texto: "No se registró ningún pago. Podés intentarlo de nuevo desde la app.",
    marca: "✕",
    color: "bg-red-100 text-red-600",
  },
};

export default async function PagoPage({ searchParams }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/mi-cuenta");

  const { estado } = await searchParams;
  const { titulo, texto, marca, color } = ESTADOS[estado] ?? ESTADOS.pendiente;

  return (
    <div
      className={`${quicksand.variable} min-h-screen flex items-start justify-center bg-sky-50 px-4 pt-12 pb-10`}
      style={{ fontFamily: "var(--font-quicksand)" }}
    >
      <div className="w-full max-w-sm rounded-3xl bg-white px-6 py-8 text-center shadow-sm">
        <span
          aria-hidden="true"
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl font-bold ${color}`}
        >
          {marca}
        </span>
        <h1 className="mt-4 text-xl font-bold text-slate-800">{titulo}</h1>
        <p className="mt-2 text-slate-600">{texto}</p>
        <p className="mt-5 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-800">
          Para seguir, cerrá esta ventana y volvé a Azimut.
        </p>
        <Link
          href="/?next=/mi-cuenta"
          className="mt-4 inline-block text-sm font-semibold text-sky-600 underline"
        >
          Ingresar desde acá
        </Link>
      </div>
    </div>
  );
}
