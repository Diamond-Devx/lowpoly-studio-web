"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MessageCircle,
  Send,
  Trash2,
  RefreshCw,
  User,
  Sparkles,
  Loader2,
  ArrowLeft,
  ExternalLink,
  FileText,
  Plus,
  Minus,
  Search,
  Percent,
  X,
  Package,
  Box,
  Sliders,
} from "lucide-react";
import type { ChatThread, QuotationItem } from "@/lib/chat/store";
import type { Bundle, Product, PromoOption } from "@/types/product";
import { QuotationCard } from "@/components/chat/QuotationCard";
import { useAdminToast } from "@/components/admin/AdminToast";
import { cn, formatPrice } from "@/lib/utils";

interface AdminChatManagerProps {
  initialThreads: ChatThread[];
  storeProducts?: Product[];
  storeBundles?: Bundle[];
  promotions?: PromoOption[];
}

export function AdminChatManager({
  initialThreads,
  storeProducts = [],
  storeBundles = [],
  promotions = [],
}: AdminChatManagerProps) {
  const { showToast } = useAdminToast();
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(
    initialThreads[0]?.sessionId || null
  );
  const [mobileShowConversation, setMobileShowConversation] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  // Quotation Builder modal state
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogTab, setCatalogTab] = useState<"products" | "bundles" | "custom">("products");
  const [quoteItems, setQuoteItems] = useState<QuotationItem[]>([]);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState("");
  const [selectedPromoId, setSelectedPromoId] = useState<string>("none");
  const [manualDiscountType, setManualDiscountType] = useState<"percent" | "fixed">("percent");
  const [manualDiscountValue, setManualDiscountValue] = useState<string>("0");
  const [quoteCustomerName, setQuoteCustomerName] = useState("");
  const [quoteValidDays, setQuoteValidDays] = useState("7");
  const [quoteNote, setQuoteNote] = useState("");
  const [sendingQuote, setSendingQuote] = useState(false);

  const activeThread = threads.find((t) => t.sessionId === activeSessionId) || null;
  const activePromos = useMemo(
    () => promotions.filter((p) => p.isActive !== false),
    [promotions]
  );

  const refreshThreads = useCallback(async (silent = true) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/admin/chat", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { ok: boolean; threads?: ChatThread[] };
      if (data.ok && Array.isArray(data.threads)) {
        setThreads(data.threads);
      }
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => refreshThreads(true), 5000);
    return () => window.clearInterval(timer);
  }, [refreshThreads]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, activeSessionId]);

  const handleSelectThread = async (thread: ChatThread) => {
    setActiveSessionId(thread.sessionId);
    setMobileShowConversation(true);
    if (thread.unreadByAdmin > 0) {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_read", sessionId: thread.sessionId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok: boolean; threads?: ChatThread[] };
        if (data.threads) setThreads(data.threads);
      }
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          sessionId: activeThread.sessionId,
          text: replyText.trim(),
        }),
      });
      const data = (await res.json()) as { ok: boolean; threads?: ChatThread[]; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message || "ส่งข้อความตอบกลับไม่สำเร็จ", "error");
        return;
      }
      if (data.threads) setThreads(data.threads);
      setReplyText("");
      showToast("ส่งคำตอบถึงลูกค้าแล้ว");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteThread = async (sessionId: string) => {
    if (!window.confirm("ยืนยันลบประวัติแชทนี้?")) return;
    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", sessionId }),
    });
    const data = (await res.json()) as { ok: boolean; threads?: ChatThread[] };
    if (res.ok && data.threads) {
      setThreads(data.threads);
      if (activeSessionId === sessionId) {
        setActiveSessionId(data.threads[0]?.sessionId || null);
        setMobileShowConversation(false);
      }
      showToast("ลบห้องแชทแล้ว");
    }
  };

  // Quotation Builder helpers
  const openQuotationBuilder = () => {
    if (!activeThread) return;
    setQuoteCustomerName(activeThread.customerName);
    setQuoteItems([]);
    setSelectedPromoId("none");
    setManualDiscountType("percent");
    setManualDiscountValue("0");
    setQuoteValidDays("7");
    setQuoteNote("");
    setCatalogSearch("");
    setQuoteModalOpen(true);
  };

  const addProductToQuote = (product: Product) => {
    setQuoteItems((prev) => {
      const existing = prev.find((i) => i.id === `prod-${product.id}`);
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `prod-${product.id}`,
          name: product.name,
          kind: "product",
          slug: product.slug,
          thumbnailUrl: product.thumbnail_url,
          unitPrice: product.price ?? 0,
          quantity: 1,
        },
      ];
    });
  };

  const addBundleToQuote = (bundle: Bundle) => {
    setQuoteItems((prev) => {
      const existing = prev.find((i) => i.id === `bundle-${bundle.id}`);
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `bundle-${bundle.id}`,
          name: `[Collection] ${bundle.name}`,
          kind: "bundle",
          slug: bundle.slug,
          thumbnailUrl: bundle.cover_url,
          unitPrice: bundle.price ?? 0,
          quantity: 1,
        },
      ];
    });
  };

  const addCustomItemToQuote = () => {
    if (!customItemName.trim()) return;
    setQuoteItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now().toString(36)}`,
        name: customItemName.trim(),
        kind: "custom",
        unitPrice: Math.max(0, Number(customItemPrice) || 0),
        quantity: 1,
      },
    ]);
    setCustomItemName("");
    setCustomItemPrice("");
  };

  const updateQuoteItem = (id: string, patch: Partial<QuotationItem>) => {
    setQuoteItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const removeQuoteItem = (id: string) => {
    setQuoteItems((prev) => prev.filter((i) => i.id !== id));
  };

  const quoteSubtotal = useMemo(
    () => quoteItems.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0),
    [quoteItems]
  );

  const selectedPromo = useMemo(
    () => activePromos.find((p) => p.id === selectedPromoId) || null,
    [activePromos, selectedPromoId]
  );

  const { discountAmount, discountType, discountValue, promoTitle, promoDescription, promoCode } =
    useMemo(() => {
      if (selectedPromoId === "manual") {
        const val = Math.max(0, Number(manualDiscountValue) || 0);
        const amt =
          manualDiscountType === "percent"
            ? Math.min(quoteSubtotal, Math.round((quoteSubtotal * Math.min(100, val)) / 100))
            : Math.min(quoteSubtotal, Math.round(val));
        return {
          discountAmount: amt,
          discountType: val > 0 ? manualDiscountType : undefined,
          discountValue: val > 0 ? val : undefined,
          promoTitle: val > 0 ? "ส่วนลดพิเศษจากแอดมิน" : undefined,
          promoDescription: undefined,
          promoCode: undefined,
        };
      }
      if (selectedPromo) {
        const amt =
          selectedPromo.discountType === "percent"
            ? Math.min(
                quoteSubtotal,
                Math.round((quoteSubtotal * Math.min(100, selectedPromo.discountValue)) / 100)
              )
            : Math.min(quoteSubtotal, Math.round(selectedPromo.discountValue));
        return {
          discountAmount: amt,
          discountType: selectedPromo.discountType,
          discountValue: selectedPromo.discountValue,
          promoTitle: selectedPromo.title,
          promoDescription: selectedPromo.description || undefined,
          promoCode: selectedPromo.code || undefined,
        };
      }
      return {
        discountAmount: 0,
        discountType: undefined,
        discountValue: undefined,
        promoTitle: undefined,
        promoDescription: undefined,
        promoCode: undefined,
      };
    }, [selectedPromoId, selectedPromo, manualDiscountType, manualDiscountValue, quoteSubtotal]);

  const quoteGrandTotal = Math.max(0, quoteSubtotal - discountAmount);

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return storeProducts.slice(0, 40);
    return storeProducts
      .filter((p) => `${p.name} ${p.slug} ${p.category?.name || ""}`.toLowerCase().includes(q))
      .slice(0, 40);
  }, [storeProducts, catalogSearch]);

  const filteredBundles = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return storeBundles;
    return storeBundles.filter((b) => `${b.name} ${b.slug}`.toLowerCase().includes(q));
  }, [storeBundles, catalogSearch]);

  const handleSendQuotation = async () => {
    if (!activeThread || quoteItems.length === 0 || sendingQuote) return;
    setSendingQuote(true);
    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_quotation",
          sessionId: activeThread.sessionId,
          quotation: {
            customerName: quoteCustomerName.trim() || activeThread.customerName,
            items: quoteItems,
            promoId: selectedPromo?.id,
            promoCode,
            promoTitle,
            promoDescription,
            discountType,
            discountValue,
            validDays: Number(quoteValidDays) || 7,
            note: quoteNote.trim() || undefined,
          },
        }),
      });
      const data = (await res.json()) as { ok: boolean; threads?: ChatThread[]; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message || "ส่งใบเสนอราคาไม่สำเร็จ", "error");
        return;
      }
      if (data.threads) setThreads(data.threads);
      setQuoteModalOpen(false);
      showToast("ส่งใบเสนอราคาเข้าห้องแชทลูกค้าเรียบร้อยแล้ว!");
    } finally {
      setSendingQuote(false);
    }
  };

  const totalUnread = threads.reduce((acc, t) => acc + (t.unreadByAdmin || 0), 0);

  return (
    <div className="flex flex-col gap-5">
      {/* Top Back Navigation + Header */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>กลับหน้าแดชบอร์ด</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text-muted hover:text-accent transition-colors"
            >
              <span>กลับหน้าเว็บหลัก</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin/promotions"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/35 text-xs font-semibold text-accent transition-colors"
            >
              <Percent className="w-3.5 h-3.5" />
              <span>จัดการส่วนลด &amp; โปรโมชั่น</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => refreshThreads(false)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-accent", refreshing && "animate-spin")} />
            <span>รีเฟรชแชท</span>
          </button>
        </div>

        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              แชทลูกค้าหน้าเว็บ &amp; ใบเสนอราคา
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-bold uppercase">
              BETA / ทดลอง
            </span>
          </div>
          <p className="text-sm text-text-muted">
            รับข้อความ ตอบกลับ และสร้างใบเสนอราคาพร้อมส่วนลดส่งให้ลูกค้าทันที ({threads.length} ห้องสนทนา
            {totalUnread > 0 ? ` · ยังไม่อ่าน ${totalUnread} ข้อความ` : ""})
          </p>
        </div>
      </div>

      {/* Main Split Chat Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
        {/* Left: Thread List */}
        <div
          className={cn(
            "lg:col-span-4 glass-card rounded-card-lg overflow-hidden flex flex-col",
            mobileShowConversation && activeThread ? "hidden lg:flex" : "flex"
          )}
        >
          <div className="px-4 py-3 border-b border-border bg-surface-2/50 text-xs font-bold text-text-muted uppercase tracking-wider">
            รายการแชทลูกค้า ({threads.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {threads.length === 0 ? (
              <div className="p-10 text-center text-xs text-text-muted flex flex-col items-center gap-2">
                <MessageCircle className="w-8 h-8 text-accent/70" />
                <span>ยังไม่มีลูกค้าทักแชทเข้ามา</span>
                <span className="text-[11px] opacity-75">
                  ลองกดปุ่ม &ldquo;แชทสอบถาม (ทดลอง)&rdquo; มุมขวาล่างหน้าเว็บเพื่อทดสอบได้เลย
                </span>
              </div>
            ) : (
              threads.map((thread) => {
                const lastMsg = thread.messages[thread.messages.length - 1];
                const isActive = thread.sessionId === activeSessionId;
                return (
                  <button
                    key={thread.sessionId}
                    type="button"
                    onClick={() => handleSelectThread(thread)}
                    className={cn(
                      "w-full text-left p-4 transition-colors flex items-start gap-3",
                      isActive ? "bg-accent/15 border-l-2 border-accent" : "hover:bg-surface-2/60"
                    )}
                  >
                    <div className="w-9 h-9 rounded-xl bg-surface-2 border border-border flex items-center justify-center text-accent shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-text truncate">
                          {thread.customerName}
                        </span>
                        {thread.unreadByAdmin > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-accent text-white text-[10px] font-bold">
                            {thread.unreadByAdmin}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-muted truncate mt-0.5">
                        {lastMsg?.quotation
                          ? `📄 ใบเสนอราคา #${lastMsg.quotation.quoteNumber}`
                          : lastMsg
                            ? lastMsg.text
                            : "..."}
                      </p>
                      <span className="block text-[10px] font-mono text-text-muted/70 mt-1">
                        {new Date(thread.updatedAt).toLocaleString("th-TH")}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Conversation */}
        <div
          className={cn(
            "lg:col-span-8 glass-card rounded-card-lg overflow-hidden flex flex-col",
            !mobileShowConversation && activeThread ? "hidden lg:flex" : "flex"
          )}
        >
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-sm text-text-muted gap-2">
              <Sparkles className="w-8 h-8 text-accent" />
              <span>เลือกห้องแชททางซ้ายเพื่ออ่านข้อความ ตอบกลับ หรือส่งใบเสนอราคา</span>
            </div>
          ) : (
            <>
              <div className="px-4 sm:px-5 py-3.5 border-b border-border bg-surface-2/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowConversation(false)}
                    className="lg:hidden p-2 rounded-xl bg-surface border border-border text-text-muted hover:text-accent"
                    aria-label="กลับรายการแชท"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-text truncate">
                      {activeThread.customerName}
                    </div>
                    <div className="text-[11px] font-mono text-text-muted truncate">
                      Session: {activeThread.sessionId}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openQuotationBuilder}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/40 text-xs font-semibold text-accent transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>สร้างใบเสนอราคา</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteThread(activeThread.sessionId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-medium text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบแชท</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3 max-h-[450px]">
                {activeThread.messages.map((msg) => {
                  const isAdmin = msg.sender === "admin";
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col gap-1",
                        isAdmin ? "items-end" : "items-start"
                      )}
                    >
                      <span className="text-[10px] text-text-muted px-1">
                        {msg.senderName} ·{" "}
                        {new Date(msg.createdAt).toLocaleTimeString("th-TH", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                      {msg.quotation ? (
                        <QuotationCard quotation={msg.quotation} />
                      ) : (
                        <div
                          className={cn(
                            "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
                            isAdmin
                              ? "rounded-tr-sm bg-accent text-white shadow-glow"
                              : "rounded-tl-sm bg-surface-2 border border-border text-text"
                          )}
                        >
                          {msg.text}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={scrollEndRef} />
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-border bg-surface-2/40 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={openQuotationBuilder}
                  title="สร้างใบเสนอราคาจากสินค้าในร้าน"
                  className="inline-flex items-center justify-center h-11 px-3 rounded-xl bg-surface border border-accent/35 hover:bg-accent/15 text-accent transition-colors shrink-0"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="พิมพ์คำตอบส่งกลับให้ลูกค้าบนหน้าเว็บทันที..."
                  className="flex-1 h-11 rounded-xl bg-surface border border-border px-4 text-sm text-text focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={sending || !replyText.trim()}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-sm font-semibold shadow-glow transition-colors shrink-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>ส่งคำตอบ</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Quotation Builder Modal */}
      {quoteModalOpen && activeThread && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-bg/85 backdrop-blur-sm"
          onClick={() => setQuoteModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="สร้างใบเสนอราคาส่งให้ลูกค้า"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92vh] rounded-card-lg bg-surface border border-accent/35 shadow-glow-lg flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-border bg-surface-2/60 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="text-lg font-extrabold text-text flex items-center gap-2">
                  <FileText className="w-5 h-5 text-accent" />
                  <span>สร้างใบเสนอราคา — {activeThread.customerName}</span>
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  เลือกสินค้าหรือคอลเลกชันจากร้าน พร้อมเลือกโปรโมชั่น/ส่วนลด แล้วส่งเข้าห้องแชททันที
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="p-2 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Left Catalog Picker, Right Quotation Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
              {/* Left: Store Products / Bundles / Custom Picker */}
              <div className="lg:col-span-6 p-5 border-b lg:border-b-0 lg:border-r border-border flex flex-col gap-3.5">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-2 border border-border">
                  <button
                    type="button"
                    onClick={() => setCatalogTab("products")}
                    className={cn(
                      "flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                      catalogTab === "products"
                        ? "bg-accent text-white shadow-glow"
                        : "text-text-muted hover:text-text"
                    )}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>สินค้า ({storeProducts.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatalogTab("bundles")}
                    className={cn(
                      "flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                      catalogTab === "bundles"
                        ? "bg-accent text-white shadow-glow"
                        : "text-text-muted hover:text-text"
                    )}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>คอลเลกชัน ({storeBundles.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatalogTab("custom")}
                    className={cn(
                      "flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                      catalogTab === "custom"
                        ? "bg-accent text-white shadow-glow"
                        : "text-text-muted hover:text-text"
                    )}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>รายการกำหนดเอง</span>
                  </button>
                </div>

                {catalogTab !== "custom" ? (
                  <>
                    <div className="relative">
                      <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="ค้นหาชื่อสินค้า / คอลเลกชัน..."
                        className="w-full h-9 rounded-xl bg-surface-2 border border-border pl-9 pr-3 text-xs text-text focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[380px] flex flex-col gap-2 pr-1">
                      {catalogTab === "products"
                        ? filteredProducts.map((product) => (
                            <div
                              key={product.id}
                              className="p-2.5 rounded-xl bg-surface-2/60 border border-border hover:border-accent/40 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="relative w-10 h-10 rounded-lg bg-surface border border-border overflow-hidden shrink-0">
                                  <Image
                                    src={product.thumbnail_url}
                                    alt={product.name}
                                    fill
                                    className="object-contain p-0.5"
                                    sizes="40px"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-text truncate">
                                    {product.name}
                                  </div>
                                  <div className="text-[11px] font-mono text-accent">
                                    {formatPrice(product.price, product.price_mode)}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => addProductToQuote(product)}
                                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-accent/15 hover:bg-accent text-accent hover:text-white border border-accent/35 text-xs font-semibold transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>เพิ่ม</span>
                              </button>
                            </div>
                          ))
                        : filteredBundles.map((bundle) => (
                            <div
                              key={bundle.id}
                              className="p-2.5 rounded-xl bg-surface-2/60 border border-border hover:border-accent/40 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="relative w-10 h-10 rounded-lg bg-surface border border-border overflow-hidden shrink-0 flex items-center justify-center">
                                  {bundle.cover_url ? (
                                    <Image
                                      src={bundle.cover_url}
                                      alt={bundle.name}
                                      fill
                                      className="object-contain p-0.5"
                                      sizes="40px"
                                    />
                                  ) : (
                                    <Package className="w-4 h-4 text-accent" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-text truncate">
                                    {bundle.name}
                                  </div>
                                  <div className="text-[11px] font-mono text-accent">
                                    {formatPrice(bundle.price, bundle.price_mode)}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => addBundleToQuote(bundle)}
                                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-accent/15 hover:bg-accent text-accent hover:text-white border border-accent/35 text-xs font-semibold transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>เพิ่ม</span>
                              </button>
                            </div>
                          ))}
                    </div>
                  </>
                ) : (
                  <div className="p-4 rounded-2xl bg-surface-2/60 border border-border flex flex-col gap-3">
                    <p className="text-xs text-text-muted">
                      เพิ่มรายการสั่งทำพิเศษ (Custom Model / ค่าปรับแต่ง / บริการเพิ่มเติม)
                    </p>
                    <div>
                      <label className="block text-[11px] text-text-muted mb-1">ชื่อรายการ *</label>
                      <input
                        type="text"
                        value={customItemName}
                        onChange={(e) => setCustomItemName(e.target.value)}
                        placeholder="เช่น สั่งทำป้ายแก๊ง 3D Custom"
                        className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-xs text-text focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-text-muted mb-1">ราคา (บาท) *</label>
                      <input
                        type="number"
                        min="0"
                        value={customItemPrice}
                        onChange={(e) => setCustomItemPrice(e.target.value)}
                        placeholder="1500"
                        className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-xs font-mono text-text focus:outline-none focus:border-accent"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={addCustomItemToQuote}
                      disabled={!customItemName.trim()}
                      className="h-9 px-4 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-xs font-semibold self-start"
                    >
                      + เพิ่มลงใบเสนอราคา
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Selected Items + Discount/Promo + Summary */}
              <div className="lg:col-span-6 p-5 flex flex-col gap-4 bg-bg/30">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-text-muted mb-1">
                      ชื่อลูกค้า / บริษัทบนใบเสนอราคา
                    </label>
                    <input
                      type="text"
                      value={quoteCustomerName}
                      onChange={(e) => setQuoteCustomerName(e.target.value)}
                      className="w-full h-9 rounded-lg bg-surface-2 border border-border px-3 text-xs text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">ยืนราคา (วัน)</label>
                    <input
                      type="number"
                      min="1"
                      max="90"
                      value={quoteValidDays}
                      onChange={(e) => setQuoteValidDays(e.target.value)}
                      className="w-full h-9 rounded-lg bg-surface-2 border border-border px-3 text-xs font-mono text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                {/* Selected Items List */}
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-bold text-text">
                    รายการในใบเสนอราคา ({quoteItems.length})
                  </div>
                  {quoteItems.length === 0 ? (
                    <div className="p-6 rounded-xl border border-dashed border-border text-center text-xs text-text-muted">
                      คลิก &ldquo;+ เพิ่ม&rdquo; สินค้าทางซ้ายเพื่อใส่ในใบเสนอราคา
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto pr-1">
                      {quoteItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-2.5 rounded-xl bg-surface-2/70 border border-border flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-text truncate">
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-text-muted">ราคา/ชิ้น:</span>
                              <input
                                type="number"
                                min="0"
                                value={item.unitPrice}
                                onChange={(e) =>
                                  updateQuoteItem(item.id, {
                                    unitPrice: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="w-20 h-6 rounded bg-surface border border-border px-1.5 text-[11px] font-mono text-accent"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuoteItem(item.id, {
                                  quantity: Math.max(1, item.quantity - 1),
                                })
                              }
                              className="w-6 h-6 rounded bg-surface border border-border flex items-center justify-center text-text-muted hover:text-text"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono font-bold text-text">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuoteItem(item.id, { quantity: item.quantity + 1 })
                              }
                              className="w-6 h-6 rounded bg-surface border border-border flex items-center justify-center text-text-muted hover:text-text"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeQuoteItem(item.id)}
                              className="ml-1 p-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Promotion & Discount Selector */}
                <div className="p-3.5 rounded-2xl bg-surface-2/60 border border-border flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-text flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-emerald-400" />
                      <span>ตัวเลือกส่วนลด &amp; โปรโมชั่น</span>
                    </label>
                    <Link
                      href="/admin/promotions"
                      target="_blank"
                      className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline font-medium"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>ปรับแก้โปรโมชั่น</span>
                    </Link>
                  </div>

                  <select
                    value={selectedPromoId}
                    onChange={(e) => setSelectedPromoId(e.target.value)}
                    className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs text-text focus:outline-none focus:border-accent"
                  >
                    <option value="none" className="bg-surface">
                      -- ไม่ใช้ส่วนลด --
                    </option>
                    {activePromos.map((p) => (
                      <option key={p.id} value={p.id} className="bg-surface">
                        {p.code ? `[${p.code}] ` : ""}
                        {p.title} (
                        {p.discountType === "percent"
                          ? `-${p.discountValue}%`
                          : `-฿${p.discountValue.toLocaleString("th-TH")}`}
                        {p.minAmount && p.minAmount > 0
                          ? ` · ขั้นต่ำ ฿${p.minAmount.toLocaleString("th-TH")}`
                          : ""}
                        )
                      </option>
                    ))}
                    <option value="manual" className="bg-surface">
                      ✏️ กำหนดส่วนลดเอง (Custom)
                    </option>
                  </select>

                  {selectedPromo && selectedPromo.description && (
                    <p className="text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1.5">
                      {selectedPromo.description}
                    </p>
                  )}

                  {selectedPromoId === "manual" && (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={manualDiscountType}
                        onChange={(e) =>
                          setManualDiscountType(e.target.value as "percent" | "fixed")
                        }
                        className="h-8 rounded-lg bg-surface border border-border px-2 text-xs text-text"
                      >
                        <option value="percent" className="bg-surface">เปอร์เซ็นต์ (%)</option>
                        <option value="fixed" className="bg-surface">จำนวนเงิน (บาท)</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        value={manualDiscountValue}
                        onChange={(e) => setManualDiscountValue(e.target.value)}
                        placeholder="จำนวนส่วนลด"
                        className="h-8 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-emerald-400"
                      />
                    </div>
                  )}
                </div>

                {/* Optional Note */}
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">
                    หมายเหตุเพิ่มเติม (เช่น เงื่อนไขชำระเงิน / ใบเสร็จบริษัท)
                  </label>
                  <input
                    type="text"
                    value={quoteNote}
                    onChange={(e) => setQuoteNote(e.target.value)}
                    placeholder="เช่น ราคานี้รวมไฟล์พร้อมติดตั้งใน FiveM แล้ว"
                    className="w-full h-9 rounded-lg bg-surface-2 border border-border px-3 text-xs text-text focus:outline-none focus:border-accent"
                  />
                </div>

                {/* Live Total Box */}
                <div className="mt-auto p-4 rounded-2xl bg-surface border border-accent/35 flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between text-text-muted">
                    <span>ยอดรวมก่อนลด</span>
                    <span className="font-mono">฿{quoteSubtotal.toLocaleString("th-TH")}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-semibold">
                      <span>ส่วนลด ({promoTitle})</span>
                      <span className="font-mono">-฿{discountAmount.toLocaleString("th-TH")}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 mt-1 border-t border-border">
                    <span className="font-bold text-text text-sm">ยอดสุทธิ</span>
                    <span className="text-2xl font-extrabold font-mono text-accent">
                      ฿{quoteGrandTotal.toLocaleString("th-TH")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 border-t border-border bg-surface-2/60 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="h-10 px-4 rounded-full bg-surface border border-border text-xs font-medium text-text-muted hover:text-text"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={quoteItems.length === 0 || sendingQuote}
                onClick={handleSendQuotation}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-xs font-bold shadow-glow transition-colors"
              >
                {sendingQuote ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>ส่งใบเสนอราคาเข้าแชทลูกค้า</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
