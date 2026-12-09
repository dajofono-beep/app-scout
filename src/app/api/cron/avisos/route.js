import { avisosDelDia } from "@/lib/push/avisar";

// Tarea diaria de notificaciones (ver vercel.json). Vercel manda
// "Authorization: Bearer <CRON_SECRET>"; sin ese secreto no corre.
export const maxDuration = 60;

export async function GET(request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return new Response("No autorizado", { status: 401 });
  }
  return Response.json(await avisosDelDia());
}
