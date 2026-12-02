import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  STATE_COOKIE_NAME,
  buildDiscordAvatarUrl,
  createSessionToken,
  getDiscordRedirectUri,
  isDiscordOAuthConfigured,
  safeEqualStrings,
  sanitizeReturnPath,
} from "@/lib/auth/discord";

export const dynamic = "force-dynamic";

interface DiscordApiUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const rawStateCookie = request.cookies.get(STATE_COOKIE_NAME)?.value;

  let expectedState = "";
  let returnTo = "/";
  if (rawStateCookie) {
    try {
      const parsed = JSON.parse(
        Buffer.from(rawStateCookie, "base64url").toString("utf8")
      ) as { state?: string; returnTo?: string };
      expectedState = parsed.state || "";
      returnTo = sanitizeReturnPath(parsed.returnTo);
    } catch {
      // Invalid state cookie handled below
    }
  }

  const redirectWithError = (code: string) => {
    const url = new URL(returnTo, origin);
    url.searchParams.set("auth_error", code);
    const res = NextResponse.redirect(url);
    res.cookies.delete(STATE_COOKIE_NAME);
    return res;
  };

  if (!isDiscordOAuthConfigured()) {
    return redirectWithError("not_configured");
  }

  const oauthError = request.nextUrl.searchParams.get("error");
  if (oauthError) {
    return redirectWithError(oauthError === "access_denied" ? "cancelled" : "oauth_failed");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");

  if (!code || !state || !expectedState || !safeEqualStrings(state, expectedState)) {
    return redirectWithError("invalid_state");
  }

  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!.trim(),
        client_secret: process.env.DISCORD_CLIENT_SECRET!.trim(),
        grant_type: "authorization_code",
        code,
        redirect_uri: getDiscordRedirectUri(origin),
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return redirectWithError("token_exchange_failed");
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return redirectWithError("token_exchange_failed");
    }

    const userRes = await fetch("https://discord.com/api/users/@me", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
      cache: "no-store",
    });

    if (!userRes.ok) {
      return redirectWithError("user_fetch_failed");
    }

    const discordUser = (await userRes.json()) as DiscordApiUser;
    if (!discordUser?.id || !discordUser?.username) {
      return redirectWithError("user_fetch_failed");
    }

    const sessionToken = createSessionToken({
      id: discordUser.id,
      username: discordUser.username,
      globalName: discordUser.global_name ?? null,
      avatarUrl: buildDiscordAvatarUrl(discordUser.id, discordUser.avatar ?? null),
    });

    const response = NextResponse.redirect(new URL(returnTo, origin));
    response.cookies.delete(STATE_COOKIE_NAME);
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch {
    return redirectWithError("oauth_failed");
  }
}
