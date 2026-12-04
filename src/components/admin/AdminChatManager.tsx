"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  MessageCircle,
  Send,
  Trash2,
  RefreshCw,
  User,
  Sparkles,
  Loader2,
} from "lucide-react";
import type { ChatThread } from "@/lib/chat/store";
import { useAdminToast } from "@/components/admin/AdminToast";
import { cn } from "@/lib/utils";

export function AdminChatManager({ initialThreads }: { initialThreads: ChatThread[] }) {
  const { showToast } = useAdminToast();
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(
    initialThreads[0]?.sessionId || null
  );
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.sessionId === activeSessionId) || null;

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
      }
      showToast("ลบห้องแชทแล้ว");
    }
  };

  const totalUnread = threads.reduce((acc, t) => acc + (t.unreadByAdmin || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              แชทลูกค้าหน้าเว็บ
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-bold uppercase">
              BETA / ทดลอง
            </span>
          </div>
          <p className="text-sm text-text-muted">
            รับข้อความและตอบกลับลูกค้าที่ทักมาจากปุ่มแชทหน้าเว็บแบบเรียลไทม์ ({threads.length} ห้องสนทนา
            {totalUnread > 0 ? ` · ยังไม่อ่าน ${totalUnread} ข้อความ` : ""})
          </p>
        </div>

        <button
          type="button"
          onClick={() => refreshThreads(false)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text self-start sm:self-auto"
        >
          <RefreshCw className={cn("w-4 h-4 text-accent", refreshing && "animate-spin")} />
          <span>รีเฟรชแชท</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[540px]">
        {/* Left: Thread List */}
        <div className="lg:col-span-4 glass-card rounded-card-lg overflow-hidden flex flex-col">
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
                        {lastMsg ? lastMsg.text : "..."}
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
        <div className="lg:col-span-8 glass-card rounded-card-lg overflow-hidden flex flex-col">
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-sm text-text-muted gap-2">
              <Sparkles className="w-8 h-8 text-accent" />
              <span>เลือกห้องแชททางซ้ายเพื่ออ่านข้อความและตอบกลับลูกค้า</span>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-border bg-surface-2/50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-text truncate">
                    {activeThread.customerName}
                  </div>
                  <div className="text-[11px] font-mono text-text-muted truncate">
                    Session: {activeThread.sessionId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteThread(activeThread.sessionId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-medium text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ลบแชท</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3 max-h-[420px]">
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
                        {msg.senderName} · {new Date(msg.createdAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                      </span>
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
                    </div>
                  );
                })}
                <div ref={scrollEndRef} />
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-border bg-surface-2/40 flex items-center gap-2.5"
              >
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
    </div>
  );
}
