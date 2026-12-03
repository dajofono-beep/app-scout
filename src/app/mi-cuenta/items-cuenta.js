// Ítems del menú de Mi Cuenta (módulo común: lo usan componentes de cliente y de servidor).
export const ITEMS = [
  { id: "principal", texto: "Principal", icono: "/Barra Lateral Familias/Principal.png" },
  { id: "social", texto: "Social", icono: "/Barra Lateral Familias/Social.png" },
  { id: "mensajes", texto: "Mensajes", icono: "/Barra Lateral Familias/Mensajes.png" },
  { id: "encuestas", texto: "Encuestas", icono: "/Barra Lateral Familias/Encuestas.png" },
  { id: "descargas", texto: "Descargas", icono: "/Barra Lateral Familias/Descargas.png" },
  { id: "consultas", texto: "Consultas", icono: "/Barra Lateral Familias/Consultas III.png" },
];

// Fondo del menú: el mismo en el cajón del celular y en la barra lateral del
// escritorio (ilustración de montañas con un velo celeste encima).
export const FONDO_MENU = {
  backgroundImage:
    "linear-gradient(rgba(2, 132, 199, 0.2), rgba(2, 132, 199, 0.2)), url('/fondo-sidebar_Micuenta.png')",
  backgroundSize: "cover",
  backgroundPosition: "right bottom",
  backgroundRepeat: "no-repeat",
};
