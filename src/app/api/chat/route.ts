import { NextRequest, NextResponse } from "next/server";
import {
  appendCustomerMessage,
  getChatThreadBySession,
  isValidChatSessionId,
} from "@/lib/chat/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId") || "";
  if (!isValidChatSessionId(sessionId)) {
    return NextResponse.json(
      { ok: false, message: "Invalid chat session" },
      { status: 400 }
    );
  }

  const thread = await getChatThreadBySession(sessionId);
  return NextResponse.json({ ok: true, thread });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      customerName?: string;
      text?: string;
    };

    if (!isValidChatSessionId(body.sessionId)) {
      return NextResponse.json(
        { ok: false, message: "Invalid chat session" },
        { status: 400 }
      );
    }

    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text || text.length > 800) {
      return NextResponse.json(
        { ok: false, message: "Message must be between 1 and 800 characters" },
        { status: 400 }
      );
    }

    const thread = await appendCustomerMessage({
      sessionId: body.sessionId,
      customerName: typeof body.customerName === "string" ? body.customerName : undefined,
      text,
    });

    if (!thread) {
      return NextResponse.json(
        { ok: false, message: "Chat service temporarily unavailable" },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, thread });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload" },
      { status: 400 }
    );
  }
}
