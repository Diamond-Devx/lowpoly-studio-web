import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  isDiscordOAuthConfigured,
  verifySessionToken,
} from "@/lib/auth/discord";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);

  return NextResponse.json(
    {
      user,
      configured: isDiscordOAuthConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
