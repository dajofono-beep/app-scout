// Reglas comunes a los avisos de vencimiento y a "familias al día", que
// aplican los pagos en cascada sobre los cargos activos de un miembro.

// Un cargo negativo (dinero a favor: venta de dulce de leche, un evento) no es
// algo a pagar: se suma a lo pagado, así descuenta lo más viejo sin importar
// en qué fecha se cargó.
export function separarAFavor(cargos, totalPagado) {
  const aPagar = [];
  let disponible = totalPagado;
  for (const c of cargos) {
    const importe = Number(c.importe);
    if (importe < 0) disponible -= importe;
    else aPagar.push(c);
  }
  return { aPagar, disponible: Math.round(disponible * 100) / 100 };
}

// Cuándo vence un cargo y si genera aviso.
// - Con concepto: la fecha y la marca de alerta del concepto actual (la copia
//   guardada en el cargo puede quedar vieja si el concepto se edita después).
// - Cargo manual (sin concepto): siempre genera aviso y vence en su fecha,
//   salvo que se le haya puesto un vencimiento al editarlo.
export function vencimientoDe(cargo, producto) {
  if (!cargo.producto_id) {
    return { fechaEfectiva: cargo.fecha_vencimiento ?? cargo.fecha, alerta: true };
  }
  return {
    fechaEfectiva: producto?.fecha_vencimiento ?? cargo.fecha_vencimiento,
    alerta: producto?.alerta_vencimiento ?? false,
  };
}
