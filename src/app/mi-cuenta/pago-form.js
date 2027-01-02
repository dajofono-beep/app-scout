"use client";

import { hoyArgentina } from "@/lib/avisos/hoy";
import { useRef, useState } from "react";
import { crearPago, crearPagoMercadoPago } from "./actions";

const hoy = () => hoyArgentina();

// Deja solo dígitos y, como mucho, una coma decimal con hasta 2 dígitos
// (formato es-AR: coma para decimales, sin separador de miles acá).
function limpiarImporte(valor) {
  const limpio = valor.replace(/[^\d,]/g, "");
  const [entero, ...resto] = limpio.split(",");
  if (resto.length === 0) return entero;
  return `${entero},${resto.join("").slice(0, 2)}`;
}

// Agrega el signo $ y el separador de miles para mostrar en el input,
// a partir del valor "limpio" guardado en el estado.
function formatearParaMostrar(importe) {
  if (!importe) return "";
  const [entero, decimales] = importe.split(",");
  const enteroFormateado = (entero || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimales !== undefined
    ? `$ ${enteroFormateado},${decimales}`
    : `$ ${enteroFormateado}`;
}

// Las fotos que saca la cámara del celular suelen pesar varios MB —
// mucho más que el límite de tamaño del server action. Se reducen acá
// (redimensionando y recomprimiendo como JPEG) antes de subirlas. Si
// algo falla, o es un formato que el navegador no puede dibujar en un
// canvas (p. ej. HEIC), se sube el archivo original tal cual.
async function comprimirImagen(archivo, maxLado = 1600, calidad = 0.75) {
  if (!archivo.type.startsWith("image/") || archivo.type === "image/heic") {
    return archivo;
  }

  try {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
    const ancho = Math.round(bitmap.width * escala);
    const alto = Math.round(bitmap.height * escala);

    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = alto;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, ancho, alto);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", calidad)
    );

    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.\w+$/, ".jpg"), {
      type: "image/jpeg",
    });
  } catch {
    return archivo;
  }
}

function DatosTransferencia({ alias, titular }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(alias);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permiso para copiar: el alias igual se puede seleccionar a mano.
    }
  }

  return (
    // Compacta a propósito: el botón "Registrar pago" tiene que entrar en la
    // pantalla del celular sin desplazarse.
    <div className="sm:col-span-3 flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-slate-700">
      <div className="min-w-0">
        {alias && (
          <p>
            Alias: <span className="font-bold break-all select-all">{alias}</span>
          </p>
        )}
        {titular && (
          <p>
            Titular: <span className="font-bold">{titular}</span>
          </p>
        )}
      </div>
      {alias && (
        <button
          type="button"
          onClick={copiar}
          aria-label="Copiar alias"
          className="shrink-0 rounded-full border border-sky-600 px-3 py-1 text-xs font-bold text-sky-700"
        >
          {copiado ? "Copiado" : "Copiar"}
        </button>
      )}
    </div>
  );
}

export default function PagoForm({ esFamiliaConVarios, familiares, miembroId, mediosPago }) {
  const formRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);
  const [importe, setImporte] = useState("");
  const [medioPago, setMedioPago] = useState("");

  const esMercadoPago = medioPago === "Mercado Pago";
  const elegido = (mediosPago ?? []).find((m) => m.nombre === medioPago);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setExito(false);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("importe", importe.replace(",", "."));

    if (esMercadoPago) {
      try {
        const resultado = await crearPagoMercadoPago(formData);
        if (!resultado.ok) {
          setError(resultado.error);
          return;
        }
        window.location.href = resultado.url;
      } catch {
        setError("Ocurrió un error inesperado. Intentá de nuevo.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const comprobante = formData.get("comprobante");
    if (comprobante && comprobante.size > 0) {
      formData.set("comprobante", await comprimirImagen(comprobante));
    }

    try {
      const resultado = await crearPago(formData);
      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      formRef.current?.reset();
      setImporte("");
      setMedioPago("");
      setExito(true);
    } catch {
      setError("Ocurrió un error inesperado. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white rounded-2xl shadow-sm p-5">
      <h2 className="font-bold mb-3">Cargar un pago</h2>

      {exito && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 mb-3 text-sm">
          <p className="font-bold">¡Gracias por tu pago!</p>
          <p>
            Quedó registrado como &quot;Pendiente&quot;. Si en 4 días nadie lo
            observa, se acredita automáticamente a tu cuenta.
          </p>
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {esFamiliaConVarios && (
          <select
            name="miembro_id"
            required
            defaultValue="reparto_igual"
            className="border border-slate-200 rounded-xl px-4 py-2.5 sm:col-span-3"
          >
            <option value="reparto_igual">
              Repartir en partes iguales entre todos
            </option>
            {(familiares ?? []).map((f) => (
              <option key={f.id} value={f.id}>
                Para: {f.apellido}, {f.nombre}
              </option>
            ))}
          </select>
        )}
        {!esFamiliaConVarios && (
          <input type="hidden" name="miembro_id" value={miembroId} />
        )}
        <input
          name="importe"
          type="text"
          inputMode="decimal"
          required
          value={formatearParaMostrar(importe)}
          onChange={(e) => setImporte(limpiarImporte(e.target.value))}
          placeholder="Importe"
          className="border border-slate-200 rounded-xl px-4 py-2.5"
        />
        {!esMercadoPago && (
          <input
            name="fecha_pago"
            type="date"
            required
            defaultValue={hoy()}
            max={hoy()}
            className="border border-slate-200 rounded-xl px-4 py-2.5"
          />
        )}
        <select
          name="medio_pago"
          value={medioPago}
          onChange={(e) => setMedioPago(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5"
        >
          <option value="">Medio de pago...</option>
          {(mediosPago ?? []).map((medio) => (
            <option key={medio.id} value={medio.nombre}>
              {medio.nombre}
            </option>
          ))}
        </select>
        {elegido?.id === "transferencia" && (elegido.alias || elegido.titular) && (
          <DatosTransferencia alias={elegido.alias} titular={elegido.titular} />
        )}
        {(medioPago === "Efectivo" || medioPago === "Transferencia") && (
          <div className="sm:col-span-3">
            <label className="block text-xs text-slate-500 mb-1">
              Adjuntar comprobante de pago
            </label>
            <input
              type="file"
              name="comprobante"
              required
              accept={medioPago === "Transferencia" ? "application/pdf,image/*" : "image/*"}
              capture={medioPago === "Efectivo" ? "environment" : undefined}
              className="text-sm w-full"
            />
          </div>
        )}

        {error && (
          <p className="sm:col-span-3 text-sm text-red-500 font-semibold">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 bg-sky-600 text-white rounded-full py-2.5 font-bold disabled:opacity-50"
        >
          {loading
            ? "Un momento..."
            : esMercadoPago
              ? "Pagar con Mercado Pago"
              : "Registrar pago"}
        </button>
      </form>
      <p className="text-xs text-slate-500 mt-2">
        {esMercadoPago
          ? "Te vamos a redirigir a Mercado Pago para completar el pago. Una vez aprobado, se acredita solo, sin esperar."
          : "El pago queda como \"Pendiente\" por 4 días, tiempo en el que el administrador puede revisarlo. Luego se acredita solo."}
      </p>
    </section>
  );
}
