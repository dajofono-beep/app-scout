// Lee las claves del proyecto de Supabase de prueba (.env.prueba) y se niega a
// seguir si apuntan al mismo proyecto que .env.local (el real).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const RAIZ = fileURLToPath(new URL("..", import.meta.url));

const leer = (archivo) =>
  Object.fromEntries(
    readFileSync(RAIZ + archivo, "utf8")
      .split(/\r?\n/)
      .filter((l) => l.includes("=") && !l.startsWith("#"))
      .map((l) => [
        l.slice(0, l.indexOf("=")).trim(),
        l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, ""),
      ])
  );

export function entornoPrueba() {
  const prueba = leer(".env.prueba");
  for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) {
    if (!prueba[k]) throw new Error(`Falta ${k} en .env.prueba`);
  }
  if (prueba.NEXT_PUBLIC_SUPABASE_URL === leer(".env.local").NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error(".env.prueba apunta al proyecto real: no se sigue");
  }
  return prueba;
}
