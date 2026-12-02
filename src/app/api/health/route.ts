import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import { isDiscordOAuthConfigured } from "@/lib/auth/discord";

export const dynamic = "force-dynamic";

export async function GET() {
  let supabaseConnected = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicSupabaseClient();
      if (supabase) {
        const { error } = await supabase.from("categories").select("id").limit(1);
        supabaseConnected = !error;
      }
    } catch {
      supabaseConnected = false;
    }
  }

  return NextResponse.json({
    ok: true,
    service: "lowpoly-studio",
    supabaseConfigured: isSupabaseConfigured(),
    supabaseConnected,
    discordOAuthConfigured: isDiscordOAuthConfigured(),
    timestamp: new Date().toISOString(),
  });
}
