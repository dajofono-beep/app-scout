// Servidor local conectado al proyecto de prueba, en el puerto 3001.
// Las variables del proceso mandan sobre las de .env.local.
import { spawn } from "node:child_process";
import { entornoPrueba, RAIZ } from "./entorno-prueba.mjs";

const env = { ...process.env, ...entornoPrueba() };
console.log("ENTORNO DE PRUEBA:", env.NEXT_PUBLIC_SUPABASE_URL);
spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "3001"], {
  cwd: RAIZ,
  env,
  stdio: "inherit",
}).on("exit", (codigo) => process.exit(codigo ?? 0));
