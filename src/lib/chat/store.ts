import { createAdminSupabaseClient } from "@/lib/supabase/server";

export interface QuotationItem {
  id: string;
  name: string;
  kind: "product" | "bundle" | "custom";
  slug?: string;
  thumbnailUrl?: string;
  unitPrice: number;
  quantity: number;
}

export interface ChatQuotation {
  quoteNumber: string;
  customerName: string;
  items: QuotationItem[];
  subtotal: number;
  promoId?: string;
  promoCode?: string;
  promoTitle?: string;
  promoDescription?: string;
  discountType?: "percent" | "fixed";
  discountValue?: number;
  discountAmount: number;
  total: number;
  validDays?: number;
  note?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "customer" | "admin";
  senderName: string;
  text: string;
  createdAt: string;
  quotation?: ChatQuotation;
}

export interface ChatThread {
  sessionId: string;
  customerName: string;
  createdAt: string;
  updatedAt: string;
  unreadByAdmin: number;
  messages: ChatMessage[];
}

const SETTINGS_KEY = "experimental_chat_threads";
const MAX_THREADS = 40;
const MAX_MESSAGES_PER_THREAD = 60;
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export function isValidChatSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === "string" && SESSION_ID_REGEX.test(sessionId.trim());
}

function makeMessageId(): string {
  return `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeThreads(raw: unknown): ChatThread[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is ChatThread => {
      return (
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as ChatThread).sessionId === "string" &&
        Array.isArray((item as ChatThread).messages)
      );
    })
    .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
}

export async function getAllChatThreads(): Promise<ChatThread[]> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", SETTINGS_KEY)
    .maybeSingle();

  if (error || !data) return [];
  return normalizeThreads(data.value);
}

async function saveAllChatThreads(threads: ChatThread[]): Promise<boolean> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) return false;

  const trimmed = normalizeThreads(threads)
    .slice(0, MAX_THREADS)
    .map((t) => ({
      ...t,
      messages: t.messages.slice(-MAX_MESSAGES_PER_THREAD),
    }));

  const { error } = await supabase.from("site_settings").upsert(
    {
      key: SETTINGS_KEY,
      value: trimmed,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  return !error;
}

export async function getChatThreadBySession(sessionId: string): Promise<ChatThread | null> {
  if (!isValidChatSessionId(sessionId)) return null;
  const threads = await getAllChatThreads();
  return threads.find((t) => t.sessionId === sessionId) || null;
}

export async function appendCustomerMessage(params: {
  sessionId: string;
  customerName?: string;
  text: string;
}): Promise<ChatThread | null> {
  const cleanSession = params.sessionId.trim();
  const cleanText = params.text.trim().slice(0, 800);
  if (!isValidChatSessionId(cleanSession) || !cleanText) return null;

  const cleanName = (params.customerName || "").trim().slice(0, 48) || "ลูกค้าหน้าเว็บ";
  const now = new Date().toISOString();
  const threads = await getAllChatThreads();
  const existingIdx = threads.findIndex((t) => t.sessionId === cleanSession);

  const newMsg: ChatMessage = {
    id: makeMessageId(),
    sender: "customer",
    senderName: cleanName,
    text: cleanText,
    createdAt: now,
  };

  let target: ChatThread;
  if (existingIdx >= 0) {
    const prev = threads[existingIdx];
    target = {
      ...prev,
      customerName: params.customerName?.trim() ? cleanName : prev.customerName,
      updatedAt: now,
      unreadByAdmin: (prev.unreadByAdmin || 0) + 1,
      messages: [...prev.messages, newMsg].slice(-MAX_MESSAGES_PER_THREAD),
    };
    threads[existingIdx] = target;
  } else {
    target = {
      sessionId: cleanSession,
      customerName: cleanName,
      createdAt: now,
      updatedAt: now,
      unreadByAdmin: 1,
      messages: [newMsg],
    };
    threads.unshift(target);
  }

  const saved = await saveAllChatThreads(threads);
  return saved ? target : null;
}

export async function appendAdminReply(params: {
  sessionId: string;
  adminName: string;
  text: string;
  quotation?: ChatQuotation;
}): Promise<ChatThread[] | null> {
  const cleanSession = params.sessionId.trim();
  const cleanText = params.text.trim().slice(0, 1200);
  if (!isValidChatSessionId(cleanSession) || (!cleanText && !params.quotation)) return null;

  const now = new Date().toISOString();
  const threads = await getAllChatThreads();
  const idx = threads.findIndex((t) => t.sessionId === cleanSession);
  if (idx < 0) return null;

  const fallbackText =
    cleanText ||
    (params.quotation
      ? `ใบเสนอราคา #${params.quotation.quoteNumber} (${params.quotation.items.length} รายการ) ยอดสุทธิ ฿${params.quotation.total.toLocaleString("th-TH")}`
      : "");

  const newMsg: ChatMessage = {
    id: makeMessageId(),
    sender: "admin",
    senderName: params.adminName.trim().slice(0, 48) || "Lowpoly Studio Team",
    text: fallbackText,
    createdAt: now,
    ...(params.quotation ? { quotation: params.quotation } : {}),
  };

  threads[idx] = {
    ...threads[idx],
    updatedAt: now,
    unreadByAdmin: 0,
    messages: [...threads[idx].messages, newMsg].slice(-MAX_MESSAGES_PER_THREAD),
  };

  const saved = await saveAllChatThreads(threads);
  return saved ? normalizeThreads(threads) : null;
}

export async function markThreadReadByAdmin(sessionId: string): Promise<ChatThread[]> {
  const threads = await getAllChatThreads();
  const idx = threads.findIndex((t) => t.sessionId === sessionId);
  if (idx >= 0 && threads[idx].unreadByAdmin > 0) {
    threads[idx] = { ...threads[idx], unreadByAdmin: 0 };
    await saveAllChatThreads(threads);
  }
  return normalizeThreads(threads);
}

export async function deleteChatThread(sessionId: string): Promise<ChatThread[]> {
  const threads = await getAllChatThreads();
  const next = threads.filter((t) => t.sessionId !== sessionId);
  await saveAllChatThreads(next);
  return normalizeThreads(next);
}
