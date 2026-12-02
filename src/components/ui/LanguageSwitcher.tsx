"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Globe, ChevronDown, Check } from "lucide-react";
import { LOCALES, type Locale } from "@/lib/i18n/translations";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  variant?: "dropdown" | "segmented";
  className?: string;
  onSelect?: () => void;
}

export function LanguageSwitcher({
  variant = "dropdown",
  className,
  onSelect,
}: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const currentMeta = LOCALES.find((item) => item.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleChoose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
    onSelect?.();
  };

  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label={t.language.selectLanguage}
        className={cn(
          "flex items-center gap-1 p-1 rounded-xl bg-surface-2 border border-border",
          className
        )}
      >
        {LOCALES.map((item) => {
          const active = item.code === locale;
          return (
            <button
              key={item.code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleChoose(item.code)}
              className={cn(
                "flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5",
                active
                  ? "bg-accent text-white shadow-glow"
                  : "text-text-muted hover:text-text hover:bg-surface/60"
              )}
            >
              <span aria-hidden="true" className="text-sm leading-none">
                {item.flag}
              </span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.language.selectLanguage}
        className={cn(
          "h-9 px-3 rounded-full bg-surface-2/85 hover:bg-surface border transition-all flex items-center gap-1.5 text-xs font-semibold text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          open ? "border-accent/60 shadow-glow" : "border-border hover:border-accent/40"
        )}
      >
        <Globe className="w-3.5 h-3.5 text-accent shrink-0" />
        <span className="tracking-wide">{currentMeta.shortLabel}</span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 text-text-muted transition-transform duration-200",
            open && "rotate-180 text-accent"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={t.language.selectLanguage}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
            className="absolute right-0 mt-2 w-44 rounded-2xl bg-surface/95 backdrop-blur-xl border border-accent/25 shadow-glow-lg overflow-hidden p-1.5 z-50"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              {t.language.selectLanguage}
            </div>
            {LOCALES.map((item) => {
              const active = item.code === locale;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => handleChoose(item.code)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors text-left",
                    active
                      ? "bg-accent/15 text-accent font-semibold"
                      : "text-text-muted hover:text-text hover:bg-surface-2"
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span aria-hidden="true" className="text-sm leading-none">
                      {item.flag}
                    </span>
                    <span className="truncate">{item.nativeLabel}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-mono opacity-75">{item.shortLabel}</span>
                    {active && <Check className="w-3.5 h-3.5 text-accent" />}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
