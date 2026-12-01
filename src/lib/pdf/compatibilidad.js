// Tres funciones que usa el lector de PDF y que no existen antes de iOS 17.4 ni
// de Chrome 119 (la app admite desde iOS 16.4 y Chrome 111). La variante
// "legacy" de pdfjs-dist 6.5.438 no las incluye. Se cargan antes que el lector,
// tanto en la página como en su proceso en segundo plano.

function agregar(destino, nombre, valor) {
  if (!destino[nombre]) {
    Object.defineProperty(destino, nombre, { value: valor, writable: true, configurable: true });
  }
}

agregar(Promise, "withResolvers", function withResolvers() {
  let resolve;
  let reject;
  const promise = new this((alResolver, alRechazar) => {
    resolve = alResolver;
    reject = alRechazar;
  });
  return { promise, resolve, reject };
});

agregar(AbortSignal, "any", function any(senales) {
  const control = new AbortController();
  for (const senal of senales) {
    if (senal.aborted) {
      control.abort(senal.reason);
      break;
    }
    senal.addEventListener("abort", () => control.abort(senal.reason), { once: true, signal: control.signal });
  }
  return control.signal;
});

// Copia en vez de traspasar la memoria: el lector solo usa el resultado.
agregar(ArrayBuffer.prototype, "transferToFixedLength", function transferToFixedLength(largo = this.byteLength) {
  const copia = new ArrayBuffer(largo);
  new Uint8Array(copia).set(new Uint8Array(this, 0, Math.min(largo, this.byteLength)));
  return copia;
});
