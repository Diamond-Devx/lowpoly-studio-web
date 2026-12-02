import { NextRequest, NextResponse } from "next/server";
import {
  STATE_COOKIE_NAME,
  generateOAuthState,
  getDiscordRedirectUri,
  isDiscordOAuthConfigured,
  sanitizeReturnPath,
} from "@/lib/auth/discord";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const returnTo = sanitizeReturnPath(request.nextUrl.searchParams.get("next"));

  if (!isDiscordOAuthConfigured()) {
    const fallbackUrl = new URL(returnTo, origin);
    fallbackUrl.searchParams.set("auth_error", "not_configured");
    return NextResponse.redirect(fallbackUrl);
  }

  const state = generateOAuthState();
  const redirectUri = getDiscordRedirectUri(origin);

  const discordAuthUrl = new URL("https://discord.com/api/oauth2/authorize");
  discordAuthUrl.searchParams.set("client_id", process.env.DISCORD_CLIENT_ID!.trim());
  discordAuthUrl.searchParams.set("redirect_uri", redirectUri);
  discordAuthUrl.searchParams.set("response_type", "code");
  discordAuthUrl.searchParams.set("scope", "identify");
  discordAuthUrl.searchParams.set("state", state);

  const cookieValue = Buffer.from(JSON.stringify({ state, returnTo }), "utf8").toString(
    "base64url"
  );

  const response = NextResponse.redirect(discordAuthUrl);
  response.cookies.set(STATE_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10, // 10 minutes
  });

  return response;
}
