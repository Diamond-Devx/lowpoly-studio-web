"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Disc as DiscordIcon,
  Loader2,
  User,
  BellRing,
  FileText,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useAuth } from "@/context/AuthContext";
import { QuotationCard } from "@/components/chat/QuotationCard";
import { cn } from "@/lib/utils";
import type { ChatMessage, ChatQuotation, ChatThread } from "@/lib/chat/store";

const SESSION_STORAGE_KEY = "lp_chat_session_id";
const NAME_STORAGE_KEY = "lp_chat_customer_name";
const LAST_SEEN_ADMIN_KEY = "lp_chat_last_seen_admin_msg_id";
const HAS_THREAD_KEY = "lp_chat_has_thread";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated = `lp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `lp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function playNotificationChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(660, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Ignore autoplay-blocked audio errors
  }
}

interface ReplyToastState {
  id: string;
  senderName: string;
  preview: string;
  isQuotation: boolean;
}

export function LiveChatWidget() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { t, locale } = useLanguage();
  const { openDiscordModal } = useDiscordModal();
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasThread, setHasThread] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [replyToast, setReplyToast] = useState<ReplyToastState | null>(null);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const lastSeenAdminIdRef = useRef<string>("");
  const lastNotifiedAdminIdRef = useRef<string>("");

  const markLatestAdminSeen = useCallback((list: ChatMessage[]) => {
    const adminMsgs = list.filter((m) => m.sender === "admin");
    const latest = adminMsgs[adminMsgs.length - 1];
    if (latest) {
      lastSeenAdminIdRef.current = latest.id;
      lastNotifiedAdminIdRef.current = latest.id;
      try {
        window.localStorage.setItem(LAST_SEEN_ADMIN_KEY, latest.id);
      } catch {
        // Ignore storage write error
      }
    }
    setUnreadCount(0);
    setReplyToast(null);
  }, []);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    setSessionId(sid);
    try {
      const savedName = window.localStorage.getItem(NAME_STORAGE_KEY);
      if (savedName) {
        setCustomerName(savedName);
      } else if (user) {
        setCustomerName(user.globalName || user.username);
      }
      const savedSeen = window.localStorage.getItem(LAST_SEEN_ADMIN_KEY);
      if (savedSeen) {
        lastSeenAdminIdRef.current = savedSeen;
      }
      if (window.localStorage.getItem(HAS_THREAD_KEY) === "1") {
        setHasThread(true);
      }
    } catch {
      if (user) setCustomerName(user.globalName || user.username);
    }
  }, [user]);

  // Listen for global "lp:open-chat" events (triggered from FAQ / Support pages)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOpenChat = () => {
      setIsOpen(true);
    };
    window.addEventListener("lp:open-chat", onOpenChat);
    return () => window.removeEventListener("lp:open-chat", onOpenChat);
  }, []);

  const fetchThread = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { ok: boolean; thread: ChatThread | null };
      if (!data.ok || !data.thread) return;

      const nextMessages = data.thread.messages || [];
      setMessages(nextMessages);

      if (nextMessages.length > 0) {
        setHasThread(true);
        try {
          window.localStorage.setItem(HAS_THREAD_KEY, "1");
        } catch {
          // Ignore storage write error
        }
      }

      const adminMsgs = nextMessages.filter((m) => m.sender === "admin");
      const latestAdmin = adminMsgs[adminMsgs.length - 1];

      if (!latestAdmin) return;

      if (isOpenRef.current) {
        markLatestAdminSeen(nextMessages);
        return;
      }

      // Compute unread admin replies since last seen
      const lastSeenIdx = lastSeenAdminIdRef.current
        ? adminMsgs.findIndex((m) => m.id === lastSeenAdminIdRef.current)
        : -1;
      const unseenCount =
        lastSeenIdx >= 0 ? adminMsgs.length - 1 - lastSeenIdx : adminMsgs.length;

      if (unseenCount > 0) {
        setUnreadCount(unseenCount);
        if (lastNotifiedAdminIdRef.current !== latestAdmin.id) {
          lastNotifiedAdminIdRef.current = latestAdmin.id;
          const isQuotation = Boolean(latestAdmin.quotation);
          const preview = isQuotation
            ? `${t.chat.newReplyQuotation} (#${latestAdmin.quotation?.quoteNumber})`
            : latestAdmin.text;

          setReplyToast({
            id: latestAdmin.id,
            senderName: latestAdmin.senderName || t.chat.adminLabel,
            preview,
            isQuotation,
          });
          playNotificationChime();

          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            window.Notification.permission === "granted" &&
            document.hidden
          ) {
            try {
              new window.Notification(t.chat.newReplyTitle, {
                body: preview,
                icon: "/logo-192.png",
              });
            } catch {
              // Ignore browser notification failure
            }
          }
        }
      }
    } catch {
      // Ignore transient poll errors
    }
  }, [sessionId, markLatestAdminSeen, t.chat.adminLabel, t.chat.newReplyQuotation, t.chat.newReplyTitle]);

  // Initial thread fetch on mount
  useEffect(() => {
    if (!sessionId || pathname.startsWith("/admin")) return;
    fetchThread();
  }, [sessionId, pathname, fetchThread]);

  // Poll continuously while chat is open OR customer has an active thread (so replies pop up immediately!)
  useEffect(() => {
    if (!sessionId || pathname.startsWith("/admin")) return;
    if (!isOpen && !hasThread) return;

    const intervalMs = isOpen ? 4000 : 5500;
    const timer = window.setInterval(fetchThread, intervalMs);
    return () => window.clearInterval(timer);
  }, [isOpen, hasThread, sessionId, pathname, fetchThread]);

  // Mark admin messages seen when opening chat
  useEffect(() => {
    if (isOpen) {
      markLatestAdminSeen(messages);
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages, markLatestAdminSeen]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const openChatWidget = () => {
    setIsOpen(true);
    markLatestAdminSeen(messages);
  };

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || !sessionId || sending) return;

    setSending(true);
    setErrorMsg(null);
    try {
      try {
        if (customerName.trim()) {
          window.localStorage.setItem(NAME_STORAGE_KEY, customerName.trim());
        }
        window.localStorage.setItem(HAS_THREAD_KEY, "1");
      } catch {
        // Ignore storage write error
      }
      setHasThread(true);

      // Politely request desktop notification permission once when customer initiates chat
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        window.Notification.permission === "default"
      ) {
        window.Notification.requestPermission().catch(() => {});
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          customerName: customerName.trim() || user?.globalName || user?.username || "",
          text: clean,
        }),
      });
      const data = (await res.json()) as { ok: boolean; thread?: ChatThread; message?: string };
      if (!res.ok || !data.ok || !data.thread) {
        setErrorMsg(t.chat.errorSend);
        return;
      }
      setMessages(data.thread.messages || []);
      setInputText("");
    } catch {
      setErrorMsg(t.chat.errorSend);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  const handleOrderQuotationDiscord = (q: ChatQuotation) => {
    setIsOpen(false);
    openDiscordModal({
      name: `ใบเสนอราคา #${q.quoteNumber} (${q.items.length} รายการ)`,
      slug: "",
      price: q.total,
      urlPath: "/products",
    });
  };

  const formatTime = (iso: string) => {
    try {
      const loc = locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "th-TH";
      return new Date(iso).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const quickPrompts = [t.chat.quick1, t.chat.quick2, t.chat.quick3];

  return (
    <div className="fixed bottom-5 right-5 z-[55] flex flex-col items-end gap-3">
      {/* Pop-up Reply Notification Toast when Chat is Closed */}
      <AnimatePresence>
        {!isOpen && replyToast && (
          <motion.div
            key={replyToast.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
            className="w-[calc(100vw-2.5rem)] sm:w-[340px] rounded-2xl bg-surface/95 backdrop-blur-xl border border-accent/60 shadow-[0_0_32px_rgba(59,158,255,0.35)] p-3.5 flex items-start gap-3"
          >
            <button
              type="button"
              onClick={openChatWidget}
              className="flex-1 flex items-start gap-3 text-left min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/45 flex items-center justify-center text-accent shrink-0 relative">
                {replyToast.isQuotation ? (
                  <FileText className="w-5 h-5" />
                ) : (
                  <BellRing className="w-5 h-5 animate-bounce" />
                )}
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-surface animate-ping" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-accent">
                    {t.chat.newReplyTitle}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-text truncate">
                  {replyToast.senderName}
                </div>
                <p className="text-xs text-text-muted line-clamp-2 mt-0.5 leading-snug">
                  {replyToast.preview}
                </p>
                <span className="inline-block text-[10px] font-semibold text-accent mt-1">
                  {t.chat.clickToOpen} →
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setReplyToast(null)}
              aria-label="ปิดการแจ้งเตือน"
              className="p-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
            role="dialog"
            aria-label={t.chat.headerTitle}
            className="w-[calc(100vw-2.5rem)] sm:w-[400px] max-h-[78vh] rounded-3xl bg-surface/95 backdrop-blur-xl border border-accent/35 shadow-glow-lg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-surface-2/85 border-b border-border flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-accent/15 border border-accent/40 flex items-center justify-center text-accent shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-text truncate">
                      {t.chat.headerTitle}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-[9px] font-bold uppercase tracking-wider text-amber-300 shrink-0">
                      {t.chat.betaBadge}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Lowpoly Studio Support</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-xl bg-surface border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Experimental Beta Notice + Optional Nickname */}
            <div className="px-4 py-2.5 bg-accent/5 border-b border-border flex flex-col gap-2 shrink-0">
              <p className="text-[11px] text-text-muted leading-relaxed flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                <span>{t.chat.betaNotice}</span>
              </p>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <User className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.chat.namePlaceholder}
                    aria-label={t.chat.nameLabel}
                    maxLength={48}
                    className="w-full h-8 rounded-lg bg-surface-2 border border-border pl-8 pr-2.5 text-xs text-text placeholder:text-text-muted/65 focus:outline-none focus:border-accent"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    openDiscordModal();
                  }}
                  className="h-8 px-2.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-[11px] font-semibold text-accent flex items-center gap-1 shrink-0 transition-colors"
                >
                  <DiscordIcon className="w-3.5 h-3.5" />
                  <span>{t.chat.openDiscord}</span>
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[220px] max-h-[380px]">
              {/* Welcome System Bubble */}
              <div className="flex flex-col items-start gap-1">
                <span className="text-[10px] text-text-muted px-1">{t.chat.adminLabel}</span>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-surface-2 border border-border px-3.5 py-2.5 text-xs text-text leading-relaxed">
                  {t.chat.emptyGreeting}
                </div>
              </div>

              {/* Quick Suggestions (when no messages yet) */}
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(prompt)}
                      className="px-2.5 py-1.5 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/30 text-[11px] text-accent font-medium text-left transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Thread Messages */}
              {messages.map((msg) => {
                const isCustomer = msg.sender === "customer";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1",
                      isCustomer ? "items-end" : "items-start"
                    )}
                  >
                    <span className="text-[10px] text-text-muted px-1">
                      {isCustomer
                        ? msg.senderName || t.chat.youLabel
                        : msg.senderName || t.chat.adminLabel}{" "}
                      · {formatTime(msg.createdAt)}
                    </span>

                    {msg.quotation ? (
                      <QuotationCard
                        quotation={msg.quotation}
                        compact
                        onOrderDiscord={handleOrderQuotationDiscord}
                      />
                    ) : (
                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words",
                          isCustomer
                            ? "rounded-tr-sm bg-accent text-white shadow-glow"
                            : "rounded-tl-sm bg-surface-2 border border-accent/30 text-text"
                        )}
                      >
                        {msg.text}
                      </div>
                    )}
                  </div>
                );
              })}

              {errorMsg && (
                <div className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
                  {errorMsg}
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-border bg-surface-2/60 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.chat.inputPlaceholder}
                maxLength={800}
                className="flex-1 h-10 rounded-xl bg-surface border border-border px-3.5 text-xs sm:text-sm text-text placeholder:text-text-muted/65 focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                aria-label={t.chat.sendAria}
                className="h-10 w-10 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-white flex items-center justify-center shadow-glow transition-colors shrink-0"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button with Unread Notification Badge */}
      <button
        type="button"
        onClick={() => (isOpen ? setIsOpen(false) : openChatWidget())}
        aria-label={t.chat.fabLabel}
        className="group relative inline-flex items-center gap-2.5 h-12 pl-4 pr-4 rounded-full bg-accent hover:bg-accent-hover text-white font-semibold text-sm shadow-glow-lg border border-white/20 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-2 -left-2 min-w-[22px] h-[22px] px-1.5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold flex items-center justify-center shadow-lg ring-2 ring-surface animate-bounce">
            {unreadCount}
          </span>
        )}
        <span className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <MessageCircle className="w-5 h-5" />
          )}
          {!isOpen && (
            <span
              className={cn(
                "absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ring-2 ring-accent",
                unreadCount > 0 ? "bg-rose-400 animate-ping" : "bg-emerald-400 animate-pulse"
              )}
            />
          )}
        </span>
        <span>{t.chat.fabLabel}</span>
        <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-bold uppercase tracking-wider">
          {t.chat.betaBadge}
        </span>
      </button>
    </div>
  );
}
