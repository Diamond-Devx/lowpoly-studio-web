import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "./config";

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
  supabase: NonNullable<ReturnType<typeof createServerSupabaseClient>>;
}

/**
 * Verifies the caller is BOTH authenticated in Supabase Auth AND listed in `public.admins`.
 * Used inside every `/admin/*` Server Component and Server Action (never rely on UI hiding alone).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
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
