"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Pencil,
  Plus,
  LayoutDashboard,
  Sliders,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAdminEdit } from "@/context/AdminEditContext";
import { cn } from "@/lib/utils";

/**
 * Floating storefront Admin Dock.
 * Visible ONLY to verified Discord Admins (allowlist) on public storefront pages.
 */
export function AdminEditBar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { user, isAdmin, editMode, toggleEditMode } = useAuth();
  const { openCreateProduct } = useAdminEdit();

  if (!isAdmin || !user || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[55] max-w-[96vw]">
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.25 }}
        className={cn(
          "flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-full backdrop-blur-xl border shadow-glow-lg transition-colors",
          editMode
            ? "bg-surface/95 border-accent/60"
            : "bg-surface/90 border-border hover:border-accent/40"
        )}
      >
        {/* Admin Badge + Edit Mode Toggle */}
        <button
          type="button"
          onClick={toggleEditMode}
          aria-pressed={editMode}
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap",
            editMode
              ? "bg-accent text-white shadow-glow"
              : "bg-surface-2 text-text hover:text-accent border border-border"
          )}
        >
          {editMode ? (
            <Pencil className="w-3.5 h-3.5" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
          )}
          <span>{editMode ? "โหมดแก้ไข: เปิดอยู่" : "โหมดแก้ไขแอดมิน"}</span>
        </button>

        <AnimatePresence initial={false}>
          {editMode && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              className="flex items-center gap-1.5 overflow-hidden"
            >
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มสินค้า</span>
              </button>

              <Link
                href="/admin/settings"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text-muted hover:text-text transition-colors whitespace-nowrap"
              >
                <Sliders className="w-3.5 h-3.5 text-accent" />
                <span>แก้หน้าแรก</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text-muted hover:text-accent transition-colors whitespace-nowrap"
        >
          <LayoutDashboard className="w-3.5 h-3.5 text-accent" />
          <span className="hidden xs:inline">หลังบ้าน</span>
        </Link>
      </motion.div>
    </div>
  );
}
