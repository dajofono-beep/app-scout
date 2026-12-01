export default function CargandoBitacora() {
  return (
    <div role="status" aria-label="Cargando la Bitácora" className="animate-pulse space-y-4">
      <div className="h-[72px] rounded-2xl bg-white" />
      <div className="h-32 rounded-2xl bg-sky-100" />
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}
