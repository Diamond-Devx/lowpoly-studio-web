import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DISCORD_SESSION_COOKIE_NAME,
  verifySessionTokenEdge,
} from "@/lib/auth/discord-edge";
import { isDiscordAdmin } from "@/lib/auth/admin-allowlist";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only guard /admin/* routes — zero overhead on public pages
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const isLoginRoute = pathname === "/admin/login";

  // 1. Primary Admin Auth: Verified Discord OAuth session + Discord Admin Allowlist
  const discordToken = request.cookies.get(DISCORD_SESSION_COOKIE_NAME)?.value;
  const discordUser = await verifySessionTokenEdge(discordToken);
  if (discordUser && isDiscordAdmin(discordUser)) {
    if (isLoginRoute) {
      const nextParam = request.nextUrl.searchParams.get("next");
      const safeNext = nextParam && nextParam.startsWith("/admin") ? nextParam : "/admin";
      return NextResponse.redirect(new URL(safeNext, request.url));
    }
    return NextResponse.next();
  }

  // 2. Fallback Admin Auth: Supabase Auth + `public.admins` allowlist
  if (!isSupabaseConfigured()) {
    if (isLoginRoute) return NextResponse.next();
    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isSupabaseAdmin = false;
  if (user) {
    const { data: adminRow } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    isSupabaseAdmin = Boolean(adminRow);
  }

  if (isLoginRoute) {
    if (isSupabaseAdmin) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return response;
  }

  if (!isSupabaseAdmin) {
    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
