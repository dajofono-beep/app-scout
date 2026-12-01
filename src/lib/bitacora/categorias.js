// Las cuatro categorías de la Bitácora, en el orden del menú. El "id" es el
// que guarda la base (migración 040) y el nombre es el que figura en los PDF.
export const CATEGORIAS = [
  {
    id: "equipamiento",
    corto: "Elegir, preparar y cuidar tu equipo",
    icono: "/bitacora/equipamiento.png",
    nombre: "Equipamiento y preparación",
    descripcion: "Todo lo relacionado con elegir, comprar, preparar y cuidar los elementos personales.",
  },
  {
    id: "tecnicas",
    corto: "Para desenvolverte en la naturaleza",
    icono: "/bitacora/tecnicas.png",
    nombre: "Técnicas y habilidades",
    descripcion: "Conocimientos prácticos para desenvolverse en la naturaleza y en las actividades scouts.",
  },
  {
    id: "seguridad",
    corto: "Prevenir riesgos y cuidarnos",
    icono: "/bitacora/seguridad.png",
    nombre: "Seguridad y cuidado",
    descripcion: "Aprender a prevenir riesgos, cuidarse y cuidar a los demás.",
  },
  {
    id: "espiritu",
    corto: "Historia, símbolos, valores e identidad",
    icono: "/bitacora/espiritu.png",
    nombre: "Espíritu Scout",
    descripcion:
      "Todo lo que permite conocer nuestra historia, nuestros símbolos, valores y la identidad del movimiento y del Grupo.",
  },
];

export const nombreCategoria = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre ?? "";
