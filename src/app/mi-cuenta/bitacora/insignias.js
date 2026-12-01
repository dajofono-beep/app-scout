// Insignias de "El desafío del Libertador". Obtenidas: a color con aro
// dorado. Pendientes: en gris.
export function Insignia({ insignia, tamano = "h-7 w-7", className = "" }) {
  return (
    <img
      src={insignia.icono}
      alt=""
      className={`${tamano} shrink-0 rounded-full ${
        insignia.obtenida ? "ring-2 ring-amber-400" : "opacity-45 grayscale"
      } ${className}`}
    />
  );
}
