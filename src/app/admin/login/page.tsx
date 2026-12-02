"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Lock, Mail, AlertTriangle, ArrowLeft, Loader2, Database } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

export default function AdminLoginPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failedCount, setFailedCount] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || submitting) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local");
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
          setError(`พยายามเข้าสู่ระบบผิดพลาดหลายครั้ง กรุณารอ ${COOLDOWN_SECONDS} วินาทีแล้วลองใหม่`);
        } else {
          setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        }
        return;
      }

      // Verify user exists in `public.admins` allowlist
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

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      const safeNext = next && next.startsWith("/admin") ? next : "/admin";
      router.replace(safeNext);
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
              <span>Admin Access Only</span>
            </div>
            <h1 className="text-2xl font-extrabold text-text tracking-tight">
              เข้าสู่ระบบหลังบ้าน
            </h1>
            <p className="text-xs text-text-muted mt-1">
              {siteConfig.name} CMS — จัดการสินค้า 3D, หมวดหมู่ และเนื้อหาหน้าแรก
            </p>
          </div>

          {!configured && (
            <div className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
              <div className="flex items-center gap-2 font-semibold mb-1.5 text-amber-300">
                <Database className="w-4 h-4 shrink-0" />
                <span>ยังไม่ได้เชื่อมต่อ Supabase</span>
              </div>
              <p>
                กรุณาใส่ <code className="font-mono text-white">NEXT_PUBLIC_SUPABASE_URL</code> และ{" "}
                <code className="font-mono text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> ในไฟล์{" "}
                <code className="font-mono text-white">.env.local</code> แล้วรัน SQL Migration ตามคู่มือใน{" "}
                <code className="font-mono text-white">README.md</code> ก่อนเข้าสู่ระบบครับ
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-text-muted mb-1.5">
                อีเมลแอดมิน (Supabase Auth)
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
                  className="w-full h-11 rounded-xl bg-surface-2 border border-border pl-10 pr-3.5 text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-text-muted mb-1.5">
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
                  className="w-full h-11 rounded-xl bg-surface-2 border border-border pl-10 pr-3.5 text-sm text-text placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!configured || submitting || cooldownLeft > 0}
              className="w-full justify-center mt-2 font-semibold shadow-glow"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังตรวจสอบสิทธิ์...</span>
                </>
              ) : cooldownLeft > 0 ? (
                <span>กรุณารอ {cooldownLeft} วินาที...</span>
              ) : (
                <span>เข้าสู่ระบบแอดมิน</span>
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
