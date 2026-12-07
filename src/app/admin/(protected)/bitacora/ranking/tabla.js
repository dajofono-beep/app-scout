import { Insignia } from "@/app/mi-cuenta/bitacora/insignias";

export default function TablaRanking({ filas, categorias }) {
  if (filas.length === 0) {
    return (
      <p className="bg-white rounded-2xl shadow-sm p-4 text-sm font-semibold text-slate-600">
        Todavía nadie sumó puntos.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto bg-white rounded-2xl shadow-sm">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500 border-b">
            <th className="px-2 py-3 sm:px-3 font-bold">Puesto</th>
            <th className="px-2 py-3 sm:px-3 font-bold">Miembro</th>
            <th className="px-2 py-3 sm:px-3 font-bold">Insignias</th>
            <th className="px-2 py-3 sm:px-3 font-bold text-right">Puntos</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => {
            const logradas = categorias.filter((c) => f.insignias.has(c.id));
            return (
              <tr key={f.id} className="border-b last:border-0">
                <td className="px-2 py-3 sm:px-3">
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 font-bold ${
                      f.puesto !== null && f.puesto <= 3 ? "bg-sky-600 text-white" : "text-slate-600"
                    }`}
                  >
                    {f.puesto ?? "—"}
                  </span>
                </td>
                <td className="px-2 py-3 sm:px-3">
                  <span className="block font-bold">{f.nombre}</span>
                  <span className="block text-xs text-slate-500">{f.rama}</span>
                </td>
                <td className="px-2 py-3 sm:px-3">
                  <span className="flex gap-1" aria-hidden="true">
                    {categorias.map((c) => (
                      <span key={c.id} className="shrink-0" title={`${c.nombre}: ${f.insignias.has(c.id) ? "lograda" : "pendiente"}`}>
                        <Insignia insignia={{ id: c.id, obtenida: f.insignias.has(c.id) }} tamano="h-6 w-6 sm:h-8 sm:w-8" />
                      </span>
                    ))}
                  </span>
                  <span className="sr-only">
                    {logradas.length ? `Logradas: ${logradas.map((c) => c.nombre).join(", ")}` : "Sin insignias"}
                  </span>
                </td>
                <td className="px-2 py-3 sm:px-3 text-right text-base font-bold">{f.puntos}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
