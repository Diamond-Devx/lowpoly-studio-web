"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Copy, Check, Disc as DiscordIcon, ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/context/AuthContext";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";

export function DiscordModal({ discordUrl }: { discordUrl?: string } = {}) {
  const effectiveDiscordUrl = discordUrl || siteConfig.discordUrl;
  const { user } = useAuth();
  const { isOpen, inquiryProduct, closeDiscordModal } = useDiscordModal();
  const { t, formatPriceLocalized } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [copiedInquiry, setCopiedInquiry] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Handle Copy URL
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(effectiveDiscordUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [effectiveDiscordUrl]);

  // Handle Copy Product Inquiry Message
  const handleCopyInquiry = useCallback(() => {
    if (!inquiryProduct) return;
    const origin = typeof window !== "undefined" ? window.location.origin : siteConfig.url;
    const priceText =
      inquiryProduct.price && inquiryProduct.price > 0
        ? formatPriceLocalized(inquiryProduct.price)
        : t.discordModal.inquirePrice;
    const targetPath = inquiryProduct.urlPath || `/products/${inquiryProduct.slug}`;
    const senderLine = user ? `\n${t.discordModal.inquiryDiscordLabel} @${user.username}` : "";
    const text = `${t.discordModal.inquiryGreeting} ${inquiryProduct.name} (${priceText})\n${t.discordModal.inquiryLinkLabel} ${origin}${targetPath}${senderLine}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedInquiry(true);
      setTimeout(() => setCopiedInquiry(false), 2000);
    });
  }, [inquiryProduct, user, formatPriceLocalized, t]);

  // Lock body scroll and trap focus
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedElement.current = document.activeElement as HTMLElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the first focusable element inside modal
    const timeout = setTimeout(() => {
      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable && focusable.length > 0) {
        focusable[0].focus();
      } else {
        modalRef.current?.focus();
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDiscordModal();
        return;
      }

      if (e.key === "Tab") {
        const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timeout);
      if (previouslyFocusedElement.current) {
        previouslyFocusedElement.current.focus();
      }
    };
  }, [isOpen, closeDiscordModal]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
          {/* Dark Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={closeDiscordModal}
            className="fixed inset-0 bg-bg/85 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Centered Modal Dialog Card */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="discord-modal-title"
            tabIndex={-1}
            initial={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.95,
              y: prefersReducedMotion ? 0 : 10,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.95,
              y: prefersReducedMotion ? 0 : 10,
            }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.25,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-card-lg bg-surface/95 border border-accent/30 p-6 sm:p-8 shadow-glow-lg backdrop-blur-xl z-10 flex flex-col items-center text-center focus:outline-none"
          >
            {/* Close Button */}
            <button
              onClick={closeDiscordModal}
              className="absolute top-4 right-4 p-2 rounded-xl bg-surface-2/80 text-text-muted hover:text-text hover:bg-surface-2 border border-border transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
              aria-label={t.discordModal.closeAria}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs font-semibold uppercase tracking-wider mb-3">
              <DiscordIcon className="w-4 h-4" />
              <span>{t.discordModal.badge}</span>
            </div>

            {/* Title */}
            <h2
              id="discord-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-text tracking-tight"
            >
              {t.discordModal.title}
            </h2>

            {/* Localized Subtitle */}
            <p className="text-text-muted text-xs sm:text-sm mt-2 max-w-sm leading-relaxed">
              {t.discordModal.subtitle}
            </p>

            {/* Optional Product Inquiry Helper */}
            {inquiryProduct && (
              <div className="w-full mt-4 p-3 rounded-xl bg-accent/10 border border-accent/25 text-left flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {t.discordModal.inquiryLabel}
                  </span>
                  <span className="block text-xs sm:text-sm font-semibold text-text truncate">
                    {inquiryProduct.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInquiry}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text transition-colors"
                >
                  {copiedInquiry ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent" />
                      <span className="text-accent">{t.discordModal.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-accent" />
                      <span>{t.discordModal.copyMessage}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* QR Code Frame with soft blue glow */}
            <div className="my-5 relative flex items-center justify-center">
              <div className="absolute inset-0 bg-accent-glow opacity-50 blur-2xl rounded-2xl pointer-events-none" />

              <div className="relative w-48 h-48 sm:w-60 sm:h-60 rounded-2xl bg-white p-3 shadow-[0_0_35px_rgba(59,158,255,0.45)] border-2 border-white/80 flex items-center justify-center overflow-hidden">
                <Image
                  src="/discord-qr-v2.png"
                  alt="Lowpoly Studio Discord QR Code"
                  width={240}
                  height={240}
                  priority
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {/* Below QR: Clickable Link & Copy Link Button */}
            <div className="w-full flex flex-col gap-3 mt-1">
              {/* Clickable link from site.ts */}
              <a
                href={effectiveDiscordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-2/80 hover:bg-surface-2 border border-border hover:border-accent/50 text-accent font-mono text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 group shadow-sm"
              >
                <span className="truncate">{effectiveDiscordUrl}</span>
                <ExternalLink className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </a>

              {/* Copy link button with animated feedback */}
              <button
                type="button"
                onClick={handleCopy}
                className="w-full py-2.5 px-4 rounded-xl bg-accent text-white font-medium text-sm hover:bg-accent-hover transition-colors shadow-glow flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent/80"
              >
                <AnimatePresence mode="wait">
                  {copied ? (
                    <motion.div
                      key="copied"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-1.5 text-white font-semibold"
                    >
                      <Check className="w-4 h-4" />
                      <span>{t.discordModal.copiedBang}</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="copy"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-1.5"
                    >
                      <Copy className="w-4 h-4" />
                      <span>{t.discordModal.copyLink}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
