"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  Mail,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Database,
  LogOut,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

function DiscordBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const supabaseConfigured = isSupabaseConfigured();
  const {
    user: discordUser,
    isAdmin: isDiscordAdminUser,
    isLoading: authLoading,
    isConfigured: discordConfigured,
    authNotice,
    loginWithDiscord,
    logout,
  } = useAuth();

  const [showEmailFallback, setShowEmailFallback] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failedCount, setFailedCount] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const getNextAdminPath = () => {
    if (typeof window === "undefined") return "/admin";
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    return next && next.startsWith("/admin") ? next : "/admin";
  };

  // Auto-redirect if already authenticated as an authorized Discord Admin
  useEffect(() => {
    if (!authLoading && discordUser && isDiscordAdminUser) {
      router.replace(getNextAdminPath());
      router.refresh();
    }
  }, [authLoading, discordUser, isDiscordAdminUser, router]);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownLeft]);

  const handleDiscordLogin = () => {
    loginWithDiscord(getNextAdminPath());
  };

  const handleSwitchDiscordAccount = async () => {
    await logout();
    loginWithDiscord(getNextAdminPath());
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || submitting) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local"
      );
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        const nextFails = failedCount + 1;
        setFailedCount(nextFails);
        if (nextFails >= MAX_ATTEMPTS) {
          setCooldownLeft(COOLDOWN_SECONDS);
          setFailedCount(0);
          setError(
            `พยายามเข้าสู่ระบบผิดพลาดหลายครั้ง กรุณารอ ${COOLDOWN_SECONDS} วินาทีแล้วลองใหม่`
          );
        } else {
          setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setError("บัญชีนี้ไม่ได้รับสิทธิ์ผู้ดูแลระบบ (ยังไม่ได้เพิ่ม UUID ลงในตาราง admins)");
        return;
      }

      router.replace(getNextAdminPath());
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อ Supabase ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[520px] ambient-glow pointer-events-none -z-10" />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.35 }}
        className="w-full max-w-md"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-text-muted hover:text-accent transition-colors mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>กลับสู่หน้าเว็บหลัก</span>
        </Link>

        <div className="glass-card rounded-card-lg p-7 sm:p-8 border border-accent/25 shadow-glow-lg">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-surface-2 border border-accent/30 flex items-center justify-center mb-3 overflow-hidden shadow-glow">
              <Image
                src="/logo-192.png"
                alt={siteConfig.name}
                width={48}
                height={48}
                className="object-contain p-1"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-[11px] font-semibold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Discord Admin Verification</span>
            </div>
            <h1 className="text-2xl font-extrabold text-text tracking-tight">
              เข้าสู่ระบบหลังบ้าน
            </h1>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              จัดการสินค้า 3D, เพิ่มรูป-โมเดล, ปรับราคา และรายละเอียดหน้าเว็บสำหรับบัญชี Discord แอดมินที่ได้รับอนุญาตเท่านั้น
            </p>
          </div>

          {authNotice && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{authNotice}</span>
            </div>
          )}

          {/* Primary Discord Admin Auth Box */}
          <div className="p-4 rounded-2xl bg-surface-2/65 border border-accent/25 flex flex-col gap-3.5">
            {authLoading ? (
              <div className="py-5 flex items-center justify-center gap-2 text-xs text-text-muted">
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
                <span>กำลังตรวจสอบเซสชัน Discord...</span>
              </div>
            ) : discordUser && isDiscordAdminUser ? (
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ยืนยันสิทธิ์แอดมินสำเร็จ กำลังเข้าสู่หลังบ้าน...</span>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-glow"
                  onClick={() => router.replace(getNextAdminPath())}
                >
                  เข้าสู่ระบบหลังบ้านทันที
                </Button>
              </div>
            ) : discordUser && !isDiscordAdminUser ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-border">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border shrink-0">
                    <Image
                      src={discordUser.avatarUrl}
                      alt={discordUser.username}
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-text truncate">
                      {discordUser.globalName || discordUser.username}
                    </div>
                    <div className="text-[11px] font-mono text-text-muted truncate">
                      @{discordUser.username} · ID: {discordUser.id}
                    </div>
                  </div>
                </div>

                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    บัญชี Discord นี้ไม่ได้อยู่ในรายชื่อแอดมินที่ได้รับอนุญาต กรุณาเปลี่ยนไปใช้บัญชีแอดมินที่กำหนดไว้
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="flex-1 justify-center shadow-glow"
                    onClick={handleSwitchDiscordAccount}
                  >
                    <DiscordBrandIcon className="w-4 h-4" />
                    <span>สลับบัญชี Discord</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="px-3.5 rounded-full bg-surface border border-border text-text-muted hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                    aria-label="ออกจากระบบ Discord"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={!discordConfigured}
                  onClick={handleDiscordLogin}
                  className="w-full justify-center shadow-glow font-semibold bg-[#5865F2] hover:bg-[#4752C4]"
                >
                  <DiscordBrandIcon className="w-5 h-5" />
                  <span>เข้าสู่ระบบหลังบ้านด้วย Discord</span>
                </Button>

                {!discordConfigured && (
                  <p className="text-[11px] text-amber-300 text-center">
                    ยังไม่ได้ตั้งค่า DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET / AUTH_SECRET
                  </p>
                )}

                <p className="text-[11px] text-text-muted text-center leading-relaxed">
                  ระบบจะตรวจสอบชื่อบัญชีและ Discord User ID โดยอัตโนมัติ เฉพาะแอดมินที่ได้รับสิทธิ์เท่านั้นจึงจะเปิดโหมดแก้ไขได้
                </p>
              </>
            )}
          </div>

          {/* Collapsible Legacy Supabase Email Fallback */}
          <div className="mt-5 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => setShowEmailFallback((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs text-text-muted hover:text-text transition-colors py-1"
            >
              <span>เข้าสู่ระบบด้วยอีเมลแอดมิน (Supabase สำรอง)</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform",
                  showEmailFallback && "rotate-180 text-accent"
                )}
              />
            </button>

            {showEmailFallback && (
              <div className="mt-4">
                {!supabaseConfigured && (
                  <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                    <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>ยังไม่ได้เชื่อมต่อ Supabase ใน .env.local</span>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitEmail} className="flex flex-col gap-3">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-medium text-text-muted mb-1"
                    >
                      อีเมลแอดมิน
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@lowpolystudio.com"
                        className="w-full h-10 rounded-xl bg-surface-2 border border-border pl-10 pr-3.5 text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-medium text-text-muted mb-1"
                    >
                      รหัสผ่าน
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full h-10 rounded-xl bg-surface-2 border border-border pl-10 pr-3.5 text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="secondary"
                    size="md"
                    disabled={!supabaseConfigured || submitting || cooldownLeft > 0}
                    className="w-full justify-center mt-1"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>กำลังตรวจสอบสิทธิ์...</span>
                      </>
                    ) : cooldownLeft > 0 ? (
                      <span>กรุณารอ {cooldownLeft} วินาที...</span>
                    ) : (
                      <span>เข้าสู่ระบบด้วยอีเมล</span>
                    )}
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
