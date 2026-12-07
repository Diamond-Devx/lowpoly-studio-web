import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/server";
import {
  appendAdminReply,
  ChatQuotation,
  deleteChatThread,
  getAllChatThreads,
  isValidChatSessionId,
  markThreadReadByAdmin,
  QuotationItem,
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

function sanitizeQuotation(raw: unknown, fallbackCustomerName: string): ChatQuotation | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.items) || obj.items.length === 0) return null;

  const items: QuotationItem[] = [];
  for (let i = 0; i < obj.items.length && items.length < 30; i++) {
    const it = obj.items[i] as Record<string, unknown>;
    if (!it || typeof it.name !== "string" || !it.name.trim()) continue;
    const unitPrice = Math.max(0, Number(it.unitPrice) || 0);
    const quantity = Math.max(1, Math.min(999, Math.round(Number(it.quantity) || 1)));
    const kind =
      it.kind === "bundle" || it.kind === "custom" ? it.kind : "product";
    items.push({
      id: typeof it.id === "string" && it.id ? it.id : `qi-${i + 1}`,
      name: it.name.trim().slice(0, 120),
      kind,
      slug: typeof it.slug === "string" ? it.slug.trim() || undefined : undefined,
      thumbnailUrl:
        typeof it.thumbnailUrl === "string" ? it.thumbnailUrl.trim() || undefined : undefined,
      unitPrice,
      quantity,
    });
  }

  if (items.length === 0) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountType =
    obj.discountType === "percent" || obj.discountType === "fixed"
      ? obj.discountType
      : undefined;
  const discountValue = Math.max(0, Number(obj.discountValue) || 0);
  let discountAmount = 0;
  if (discountType === "percent") {
    discountAmount = Math.min(subtotal, Math.round((subtotal * Math.min(100, discountValue)) / 100));
  } else if (discountType === "fixed") {
    discountAmount = Math.min(subtotal, Math.round(discountValue));
  }
  const total = Math.max(0, subtotal - discountAmount);

  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const defaultQuoteNo = `QT-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    quoteNumber:
      typeof obj.quoteNumber === "string" && obj.quoteNumber.trim()
        ? obj.quoteNumber.trim().slice(0, 40)
        : defaultQuoteNo,
    customerName:
      typeof obj.customerName === "string" && obj.customerName.trim()
        ? obj.customerName.trim().slice(0, 80)
        : fallbackCustomerName,
    items,
    subtotal,
    promoId: typeof obj.promoId === "string" ? obj.promoId.trim() || undefined : undefined,
    promoCode: typeof obj.promoCode === "string" ? obj.promoCode.trim() || undefined : undefined,
    promoTitle:
      typeof obj.promoTitle === "string" ? obj.promoTitle.trim().slice(0, 120) || undefined : undefined,
    promoDescription:
      typeof obj.promoDescription === "string"
        ? obj.promoDescription.trim().slice(0, 300) || undefined
        : undefined,
    discountType,
    discountValue: discountType ? discountValue : undefined,
    discountAmount,
    total,
    validDays:
      Number.isFinite(Number(obj.validDays)) && Number(obj.validDays) > 0
        ? Math.min(90, Math.round(Number(obj.validDays)))
        : 7,
    note: typeof obj.note === "string" ? obj.note.trim().slice(0, 400) || undefined : undefined,
    createdAt: now.toISOString(),
  };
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
      action?: "reply" | "send_quotation" | "mark_read" | "delete";
      sessionId?: string;
      text?: string;
      quotation?: unknown;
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

    if (body.action === "send_quotation") {
      const existing = (await getAllChatThreads()).find((t) => t.sessionId === body.sessionId);
      if (!existing) {
        return NextResponse.json({ ok: false, message: "Thread not found" }, { status: 404 });
      }
      const quotation = sanitizeQuotation(body.quotation, existing.customerName);
      if (!quotation) {
        return NextResponse.json(
          { ok: false, message: "กรุณาเลือกสินค้าอย่างน้อย 1 รายการในใบเสนอราคา" },
          { status: 400 }
        );
      }

      const threads = await appendAdminReply({
        sessionId: body.sessionId,
        adminName: session.displayName || "Lowpoly Studio Team",
        text: typeof body.text === "string" ? body.text.trim() : "",
        quotation,
      });

      if (!threads) {
        return NextResponse.json({ ok: false, message: "Failed to save quotation" }, { status: 500 });
      }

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
