import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/server";
import {
  appendAdminReply,
  deleteChatThread,
  getAllChatThreads,
  isValidChatSessionId,
  markThreadReadByAdmin,
} from "@/lib/chat/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const threads = await getAllChatThreads();
  return NextResponse.json({ ok: true, threads });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  if (!session.canWrite) {
    return NextResponse.json(
      { ok: false, message: "Service role key required for write actions" },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: "reply" | "mark_read" | "delete";
      sessionId?: string;
      text?: string;
    };

    if (!isValidChatSessionId(body.sessionId)) {
      return NextResponse.json({ ok: false, message: "Invalid sessionId" }, { status: 400 });
    }

    if (body.action === "mark_read") {
      const threads = await markThreadReadByAdmin(body.sessionId);
      return NextResponse.json({ ok: true, threads });
    }

    if (body.action === "delete") {
      const threads = await deleteChatThread(body.sessionId);
      return NextResponse.json({ ok: true, threads });
    }

    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) {
      return NextResponse.json({ ok: false, message: "Reply text is required" }, { status: 400 });
    }

    const threads = await appendAdminReply({
      sessionId: body.sessionId,
      adminName: session.displayName || "Lowpoly Studio Team",
      text,
    });

    if (!threads) {
      return NextResponse.json({ ok: false, message: "Thread not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, threads });
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
}
