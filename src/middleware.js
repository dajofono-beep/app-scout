import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Refresca la sesión de Supabase en cada request para que los Server
// Components siempre reciban cookies de sesión válidas.
export async function middleware(request) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Con la sesión de un miembro abierta, la pantalla de ingreso sigue de largo
  // a Mi Cuenta. Solo al abrirla (GET): el envío del formulario no se toca.
  // Se exige el miembro, igual que en Mi Cuenta: una sesión de Administración
  // quedaría saltando entre las dos pantallas.
  if (user && request.method === "GET" && request.nextUrl.pathname === "/") {
    const { data: miembro } = await supabase
      .from("miembros")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (miembro) {
      const pedido = request.nextUrl.searchParams.get("next");
      const destino = pedido?.startsWith("/mi-cuenta") ? pedido : "/mi-cuenta";
      const salto = NextResponse.redirect(new URL(destino, request.url));
      // La sesión puede haberse renovado recién: las cookies viajan con el salto.
      response.cookies.getAll().forEach((cookie) => salto.cookies.set(cookie));
      return salto;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
