import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isSupabaseConfigured,
  isSupabaseServiceRoleConfigured,
} from "./config";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/discord";
import { isDiscordAdmin } from "@/lib/auth/admin-allowlist";

/**
 * Cookie-less public Supabase client for SSG / ISR public reads.
 * Does NOT call `cookies()`, preserving full static/cached performance on public pages.
 */
export function createPublicSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

/**
 * Privileged server-only Supabase client (Service Role) used ONLY after
 * server-side `requireAdmin()` verifies an allowlisted Discord admin session.
 * NEVER import or expose `SUPABASE_SERVICE_ROLE_KEY` to client code.
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseServiceRoleConfigured()) return null;
  return createClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Cookie-aware Supabase server client for `/admin/*` pages and Server Actions.
 */
export function createServerSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = cookies();

  return createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Safe to ignore when called from a Server Component render (middleware refreshes cookies)
        }
      },
    },
  });
}

export interface AdminSession {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  discordId?: string;
  authType: "discord" | "supabase";
  canWrite: boolean;
  supabase: SupabaseClient | null;
}

/**
 * Verifies the caller is EITHER:
 * 1) Authenticated via Discord OAuth (`lp_discord_session`) AND in the Discord Admin Allowlist, OR
 * 2) Authenticated via Supabase Auth AND listed in `public.admins`.
 * Used inside every `/admin/*` Server Component, API route, and Server Action.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = cookies();

  // 1. Primary: Discord OAuth Admin Allowlist
  const discordToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const discordUser = verifySessionToken(discordToken);

  if (discordUser && isDiscordAdmin(discordUser)) {
    const serviceClient = createAdminSupabaseClient();
    const readClient = serviceClient ?? createPublicSupabaseClient();

    return {
      userId: discordUser.id,
      email: `@${discordUser.username}`,
      displayName: discordUser.globalName || discordUser.username,
      avatarUrl: discordUser.avatarUrl,
      discordId: discordUser.id,
      authType: "discord",
      canWrite: Boolean(serviceClient),
      supabase: readClient,
    };
  }

  // 2. Fallback: Supabase Email/Password Auth + `public.admins`
  const supabase = createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data: adminRow, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) return null;

  return {
    userId: user.id,
    email: user.email || "admin",
    displayName: user.email?.split("@")[0] || "Admin",
    authType: "supabase",
    canWrite: true,
    supabase,
  };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}

export async function requireWritableAdmin(): Promise<
  AdminSession & { supabase: SupabaseClient }
> {
  const session = await requireAdmin();
  if (!session.canWrite || !session.supabase) {
    throw new Error("MISSING_SERVICE_ROLE_KEY");
  }
  return session as AdminSession & { supabase: SupabaseClient };
}
