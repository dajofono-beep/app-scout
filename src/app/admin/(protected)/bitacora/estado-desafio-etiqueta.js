const ESTADOS = {
  listo: ["Listo", "bg-green-100 text-green-800"],
  incompleto: ["Incompleto", "bg-amber-100 text-amber-900"],
  sin: ["Sin desafío", "bg-slate-100 text-slate-600"],
};

export default function EtiquetaDesafio({ estado }) {
  const [texto, clase] = ESTADOS[estado] ?? ESTADOS.sin;
  return <span className={`text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${clase}`}>{texto}</span>;
}
