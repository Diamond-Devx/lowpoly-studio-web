"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Box,
  FolderTree,
  Package,
  Sliders,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  AlertTriangle,
  MessageCircle,
  Trophy,
  Percent,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminEmail: string;
  adminDisplayName?: string;
  adminAvatarUrl?: string;
  adminDiscordId?: string;
  canWrite?: boolean;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { label: "ภาพรวม (Dashboard)", href: "/admin", icon: LayoutDashboard },
  { label: "จัดการสินค้า", href: "/admin/products", icon: Box },
  { label: "หมวดหมู่", href: "/admin/categories", icon: FolderTree },
  { label: "คอลเลกชัน (Bundles)", href: "/admin/bundles", icon: Package },
  { label: "แชทลูกค้า (ทดลอง)", href: "/admin/chat", icon: MessageCircle },
  { label: "ส่วนลด & โปรโมชั่น", href: "/admin/promotions", icon: Percent },
  { label: "อันดับ & เซิร์ฟเวอร์", href: "/admin/rankings", icon: Trophy },
  { label: "เนื้อหาหน้าแรก", href: "/admin/settings", icon: Sliders },
];

export function AdminShell({
  adminEmail,
  adminDisplayName,
  adminAvatarUrl,
  adminDiscordId,
  canWrite = true,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut().catch(() => {});
      }
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1.5 flex-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              active
                ? "text-white bg-accent/15 border border-accent/35 shadow-glow"
                : "text-text-muted hover:text-text hover:bg-surface-2/80 border border-transparent"
            )}
          >
            <Icon className={cn("w-4 h-4 shrink-0", active ? "text-accent" : "text-text-muted")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-bg text-text">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-border bg-surface/85 sticky top-0 h-screen p-5">
        <Link href="/admin" className="flex items-center gap-3 mb-7 px-1">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-accent/30 bg-surface-2 shrink-0">
            <Image
              src="/logo-192.png"
              alt={siteConfig.name}
              width={40}
              height={40}
              className="w-full h-full object-contain p-0.5"
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-wider uppercase truncate">
              {siteConfig.brandWord} <span className="text-accent">Admin</span>
            </div>
            <div className="text-[10px] font-mono text-text-muted uppercase flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-accent" />
              <span>CMS Studio</span>
            </div>
          </div>
        </Link>

        {renderNavLinks()}

        {/* Sidebar Footer */}
        <div className="pt-4 mt-4 border-t border-border flex flex-col gap-2">
          <div className="px-3 py-2.5 rounded-xl bg-surface-2/70 border border-border flex items-center gap-2.5">
            {adminAvatarUrl && (
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-accent/40 shrink-0">
                <Image
                  src={adminAvatarUrl}
                  alt={adminDisplayName || adminEmail}
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-accent font-semibold">
                {adminDiscordId ? "Discord Admin" : "ผู้ดูแลระบบ"}
              </div>
              <div className="text-xs font-semibold text-text truncate">
                {adminDisplayName || adminEmail}
              </div>
              <div className="text-[10px] font-mono text-text-muted truncate">
                {adminEmail}
              </div>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text-muted hover:text-accent transition-colors"
          >
            <span>กลับหน้าเว็บ (โหมดแก้ไข)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-medium text-rose-400 transition-colors disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? "กำลังออก..." : "ออกจากระบบ"}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-40 h-16 px-4 border-b border-border bg-surface/90 backdrop-blur-md flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image
              src="/logo-192.png"
              alt={siteConfig.name}
              width={32}
              height={32}
              className="rounded-lg border border-border"
            />
            <span className="text-sm font-extrabold uppercase tracking-wider">
              {siteConfig.brandWord} <span className="text-accent">Admin</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="เปิดเมนูแอดมิน"
            className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center text-text"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              className="lg:hidden fixed inset-x-0 top-16 z-40 bg-surface/95 backdrop-blur-xl border-b border-border p-4 shadow-glow-lg flex flex-col gap-3"
            >
              {renderNavLinks(() => setMobileOpen(false))}
              <div className="pt-3 border-t border-border flex items-center gap-2">
                <Link
                  href="/"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-surface-2 border border-border text-xs font-medium text-text"
                >
                  <span>กลับหน้าเว็บจริง</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-400"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>ออกจากระบบ</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {!canWrite && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-amber-300 mb-0.5">
                  โหมดอ่านอย่างเดียว — กรุณาเพิ่ม SUPABASE_SERVICE_ROLE_KEY เพื่อเปิดการบันทึกข้อมูล
                </div>
                <p>
                  คุณยืนยันตัวตนแอดมินผ่าน Discord เรียบร้อยแล้ว หากต้องการบันทึกการเพิ่ม/แก้ไขสินค้า,
                  อัปโหลดไฟล์ <code className="font-mono text-white">.glb</code> / รูปภาพ และแก้เนื้อหาหน้าเว็บเข้าฐานข้อมูล
                  Supabase กรุณาคัดลอก <code className="font-mono text-white">service_role</code> key จาก
                  Supabase Dashboard (Project Settings → API) มาใส่ในตัวแปร{" "}
                  <code className="font-mono text-white">SUPABASE_SERVICE_ROLE_KEY</code> ใน{" "}
                  <code className="font-mono text-white">.env.local</code> (และตั้งค่าบน Vercel / Cloudflare Secrets ด้วย)
                </p>
              </div>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
