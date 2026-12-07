// Insignias de "El desafío del Libertador": parches bordados, a color cuando
// se obtienen y en gris mientras están pendientes. El id es el de la categoría.
export const rutaParche = (id, obtenida) =>
  `/bitacora/parches/${id}${obtenida ? "" : "-sin-obtener"}.webp`;

export function Insignia({ insignia, tamano = "h-7 w-7", className = "" }) {
  return (
    <img
      src={rutaParche(insignia.id, insignia.obtenida)}
      alt=""
      className={`${tamano} shrink-0 object-contain ${className}`}
    />
  );
}
