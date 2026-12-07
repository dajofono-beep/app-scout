// La base entrega como máximo 1000 filas por pedido y, si hay más, corta sin
// avisar. Esto pide de a tandas hasta traerlas todas. "consulta" arma la
// consulta de nuevo cada vez y tiene que ordenar por un dato único (por
// ejemplo el id) al final, para que ninguna fila se repita ni se pierda.
export async function leerTodo(consulta, tanda = 1000) {
  const filas = [];
  for (let desde = 0; ; desde += tanda) {
    const { data, error } = await consulta().range(desde, desde + tanda - 1);
    if (error) return { data: null, error };
    filas.push(...data);
    if (data.length < tanda) return { data: filas, error: null };
  }
}
