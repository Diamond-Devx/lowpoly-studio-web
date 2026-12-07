"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Menu,
  X,
  ExternalLink,
  LogOut,
  ChevronDown,
  MessageSquare,
  AlertCircle,
  ShieldCheck,
  Pencil,
  LayoutDashboard,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useAuth } from "@/context/AuthContext";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

function DiscordBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/products" && pathname.startsWith("/collections")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { openDiscordModal } = useDiscordModal();
  const {
    user,
    isAdmin,
    editMode,
    toggleEditMode,
    isLoading,
    authNotice,
    clearAuthNotice,
    loginWithDiscord,
    logout,
  } = useAuth();
  const { t } = useLanguage();

  const navLinks: { label: string; href: string; badge?: string; muted?: boolean }[] = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.products, href: "/products" },
    { label: t.nav.faq, href: "/faq" },
    { label: t.nav.legal, href: "/legal" },
    { label: t.nav.topup, href: "/topup", badge: t.nav.topupSoon, muted: true },
    { label: t.nav.support, href: "/support" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close user dropdown on outside click or Escape
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen]);

  const displayName = user ? user.globalName || user.username : "";

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-surface/85 backdrop-blur-lg border-b border-border shadow-lg"
          : "bg-surface/35 backdrop-blur-md border-b border-border/40"
      )}
    >
      {/* Row 1: Brand Logo (Left) + Language & Discord Account (Right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[68px] flex items-center justify-between gap-4">
        {/* Brand Logo (Top-Left) */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none shrink-0"
          aria-label={`${siteConfig.name} Home`}
        >
          <div className="relative w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center border border-border/80 bg-surface-2 transition-all duration-300 group-hover:scale-105 group-hover:border-accent/80 group-hover:shadow-[0_0_20px_var(--accent-glow)] motion-reduce:transform-none motion-reduce:transition-none motion-reduce:shadow-none">
            <Image
              src="/logo-192.png"
              alt={siteConfig.name}
              width={40}
              height={40}
              priority
              className="w-full h-full object-contain p-0.5 transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-wider text-text uppercase flex items-center gap-1.5">
              <span>{siteConfig.brandWord}</span>
              <span className="text-accent font-extrabold">Studio</span>
            </span>
            <span className="text-[10px] text-text-muted tracking-widest uppercase -mt-1 font-mono">
              FIVEM 3D ASSETS
            </span>
          </div>
        </Link>

        {/* Top-Right: Language Switcher + Discord Auth Action (Desktop) */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <LanguageSwitcher />

          {isLoading ? (
            <div className="h-9 w-40 rounded-full bg-surface-2/80 border border-border animate-pulse" />
          ) : user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-surface-2/90 hover:bg-surface border border-border hover:border-accent/50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="relative w-7 h-7 rounded-full overflow-hidden border border-accent/40 shrink-0 bg-surface">
                  <Image
                    src={user.avatarUrl}
                    alt={displayName}
                    width={28}
                    height={28}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-text max-w-[120px] truncate">
                  {displayName}
                </span>
                {isAdmin && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-accent/20 border border-accent/40 text-[9px] font-bold uppercase tracking-wider text-accent">
                    <ShieldCheck className="w-2.5 h-2.5" />
                    Admin
                  </span>
                )}
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 text-text-muted transition-transform",
                    userMenuOpen && "rotate-180 text-accent"
                  )}
                />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-surface/95 backdrop-blur-xl border border-accent/25 shadow-glow-lg overflow-hidden p-2 z-50"
                  >
                    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-2/70 border border-border mb-1.5">
                      <div className="relative w-9 h-9 rounded-full overflow-hidden border border-accent/40 shrink-0">
                        <Image
                          src={user.avatarUrl}
                          alt={displayName}
                          width={36}
                          height={36}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-text truncate">{displayName}</div>
                        <div className="text-[11px] font-mono text-text-muted truncate">
                          @{user.username}
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="mb-1.5 pb-1.5 border-b border-border flex flex-col gap-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            toggleEditMode();
                            setUserMenuOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors text-left",
                            editMode
                              ? "bg-accent/15 text-accent border border-accent/35"
                              : "text-text hover:bg-surface-2"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Pencil className="w-3.5 h-3.5 text-accent" />
                            <span>โหมดแก้ไขหน้าเว็บ</span>
                          </span>
                          <span
                            className={cn(
                              "px-1.5 py-0.5 rounded-md text-[10px] font-mono",
                              editMode
                                ? "bg-accent text-white"
                                : "bg-surface-2 text-text-muted border border-border"
                            )}
                          >
                            {editMode ? "ON" : "OFF"}
                          </span>
                        </button>

                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setUserMenuOpen(false)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-accent hover:bg-accent/10 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>จัดการหลังบ้าน (Admin CMS)</span>
                        </Link>
                      </div>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        openDiscordModal();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-muted hover:text-text hover:bg-surface-2 transition-colors text-left"
                    >
                      <MessageSquare className="w-4 h-4 text-accent" />
                      <span>{t.nav.joinDiscordServer}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors text-left mt-0.5"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.nav.logout}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Button
              size="sm"
              variant="primary"
              className="shadow-glow whitespace-nowrap"
              onClick={() => loginWithDiscord()}
            >
              <DiscordBrandIcon className="w-4 h-4" />
              <span>{t.nav.loginWithDiscord}</span>
            </Button>
          )}
        </div>

        {/* Mobile Controls: Language Switcher + Menu Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center text-text hover:text-accent focus:outline-none"
            aria-label={t.nav.toggleMenu}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Dedicated Navigation Bar (Desktop, separated cleanly below brand bar) */}
      <div
        className={cn(
          "hidden lg:block border-t transition-colors duration-300",
          isScrolled ? "border-border/80 bg-surface-2/50" : "border-border/40 bg-surface/45"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <nav className="flex items-center gap-1.5" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = isNavLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  title={link.badge ? `${link.label} (${link.badge})` : link.label}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 relative whitespace-nowrap inline-flex items-center gap-1.5",
                    isActive
                      ? "text-accent bg-accent/10"
                      : link.muted
                        ? "text-text-muted/80 hover:text-text hover:bg-surface-2/60"
                        : "text-text-muted hover:text-text hover:bg-surface-2/60"
                  )}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-[10px] font-bold text-amber-300 leading-none">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId={prefersReducedMotion ? undefined : "navbar-indicator"}
                      className="absolute inset-0 rounded-full border border-accent/35 pointer-events-none"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={openDiscordModal}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-accent bg-accent/10 hover:bg-accent/20 border border-accent/25 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span>{t.nav.discord}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>
      </div>

      {/* Dismissible Auth Notice Banner */}
      <AnimatePresence>
        {authNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="max-w-3xl mx-auto px-4 pb-3"
          >
            <div
              role="status"
              className="flex items-start sm:items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-surface/95 backdrop-blur-xl border border-accent/40 shadow-glow text-xs sm:text-sm text-text"
            >
              <div className="flex items-start sm:items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-accent shrink-0 mt-0.5 sm:mt-0" />
                <span>{authNotice}</span>
              </div>
              <button
                type="button"
                onClick={clearAuthNotice}
                aria-label={t.nav.closeNotice}
                className="p-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: "easeInOut" }}
            className="lg:hidden bg-surface/95 backdrop-blur-xl border-b border-border overflow-hidden px-4 py-6"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-4 py-3 rounded-xl text-base font-medium transition-colors flex items-center justify-between gap-2",
                    isNavLinkActive(pathname, link.href)
                      ? "bg-accent/10 text-accent border border-accent/20"
                      : "text-text-muted hover:text-text hover:bg-surface-2"
                  )}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[11px] font-semibold text-amber-300">
                      {link.badge}
                    </span>
                  )}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openDiscordModal();
                }}
                className="w-full px-4 py-3 rounded-xl text-base font-medium text-text-muted hover:text-text hover:bg-surface-2 flex items-center justify-between text-left"
              >
                <span>{t.nav.joinDiscordServer}</span>
                <ExternalLink className="w-4 h-4 opacity-60" />
              </button>

              {/* Language Switcher inside Mobile Drawer */}
              <div className="pt-3 mt-1 border-t border-border">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-2 px-1">
                  {t.language.label}
                </span>
                <LanguageSwitcher variant="segmented" />
              </div>

              <div className="pt-4 mt-2 border-t border-border">
                {user ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 border border-border">
                      <div className="relative w-10 h-10 rounded-full overflow-hidden border border-accent/40 shrink-0">
                        <Image
                          src={user.avatarUrl}
                          alt={displayName}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-text truncate">{displayName}</div>
                        <div className="text-xs font-mono text-text-muted truncate">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            toggleEditMode();
                            setMobileMenuOpen(false);
                          }}
                          className={cn(
                            "h-10 rounded-full border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                            editMode
                              ? "bg-accent text-white border-accent shadow-glow"
                              : "bg-surface-2 border-border text-text"
                          )}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{editMode ? "แก้ไข: ON" : "โหมดแก้ไข"}</span>
                        </button>
                        <Link
                          href="/admin"
                          onClick={() => setMobileMenuOpen(false)}
                          className="h-10 rounded-full bg-accent/15 border border-accent/40 text-accent text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5" />
                          <span>หลังบ้าน CMS</span>
                        </Link>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        await logout();
                      }}
                      className="w-full h-11 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full justify-center"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      loginWithDiscord();
                    }}
                  >
                    <DiscordBrandIcon className="w-4 h-4" />
                    <span>{t.nav.loginWithDiscord}</span>
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    {/* Desktop spacer so page headers never tuck under the 2-row fixed navbar */}
    <div className="hidden lg:block h-10 pointer-events-none" aria-hidden="true" />
    </>
  );
}
