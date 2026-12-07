"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Disc as DiscordIcon,
  ExternalLink,
  Copy,
  Check,
  Cpu,
  Layers,
  Tag,
  Box,
  Image as ImageIcon,
  Images,
  Users,
  UserCheck,
  Pencil,
  Youtube,
} from "lucide-react";
import { Product } from "@/types/product";
import { Product3DViewer } from "@/components/products/Product3DViewer";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useAdminEdit } from "@/context/AdminEditContext";
import { getProductMedia } from "@/lib/product-images";
import { shouldShowPedGender } from "@/lib/product-category";
import { getYouTubeEmbedUrl, getYouTubeWatchUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";

const FiveMPedPreviewViewer = dynamic(
  () =>
    import("@/components/products/FiveMPedPreviewViewer").then(
      (mod) => mod.FiveMPedPreviewViewer
    ),
  { ssr: false }
);

interface ProductQuickViewModalProps {
  products: Product[];
  activeSlug: string | null;
  layoutPrefix?: string;
  onSelectSlug: (slug: string | null) => void;
}

const infoSlideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 28 : dir < 0 ? -28 : 0,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -28 : dir < 0 ? 28 : 0,
  }),
};

/**
 * Full-screen Product 3D Quick-View Modal (SPEC Section 6A):
 * - Shared-element layoutId transition from clicked card
 * - Dark blurred backdrop, body scroll lock, focus trap, aria-modal
 * - 3D viewer left (mounts ONLY when open), staggered info lines right
 * - Prev / Next arrows (mouse & keyboard ArrowLeft/ArrowRight) without closing
 * - Shallow URL sync to `/products/[slug]` so the link is shareable & refreshable
 */
export function ProductQuickViewModal({
  products,
  activeSlug,
  layoutPrefix = "catalog",
  onSelectSlug,
}: ProductQuickViewModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const { isOpen: isDiscordOpen, openDiscordModal } = useDiscordModal();
  const { editMode } = useAuth();
  const { openEditProduct } = useAdminEdit();
  const {
    t,
    formatGender,
    formatPriceLocalized,
    translateCategory,
    translateProductDescription,
  } = useLanguage();
  const [direction, setDirection] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mediaMode, setMediaMode] = useState<"3d" | "ped" | "video" | "standalone" | "group">("3d");
  const [imageLoaded, setImageLoaded] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const returnUrlRef = useRef<string | null>(null);
  const isDiscordOpenRef = useRef(isDiscordOpen);
  isDiscordOpenRef.current = isDiscordOpen;

  const activeIndex = activeSlug ? products.findIndex((p) => p.slug === activeSlug) : -1;
  const activeProduct = activeIndex >= 0 ? products[activeIndex] : null;
  const activeMedia = activeProduct ? getProductMedia(activeProduct) : null;
  const activeHas3D = Boolean(activeProduct?.model_url?.trim());
  const activeVideoEmbedUrl = getYouTubeEmbedUrl(activeProduct?.video_url);
  const activeVideoWatchUrl = getYouTubeWatchUrl(activeProduct?.video_url);
  // Individual item quick-view intentionally omits the Collection group banner (G01)
  const hasGroupImage = false;
  const activeImageSrc = activeProduct
    ? mediaMode === "group" && hasGroupImage && activeMedia?.groupUrl
      ? activeMedia.groupUrl
      : activeMedia?.standaloneUrl || activeProduct.thumbnail_url
    : "";
  const isOpen = Boolean(activeProduct);
  const hasMultiple = products.length > 1;

  // Reset image loaded state whenever displayed image URL or mode changes
  useEffect(() => {
    setImageLoaded(false);
  }, [activeImageSrc, mediaMode]);

  // Reset media mode cleanly when modal closes or switched product lacks the active media type
  useEffect(() => {
    if (!activeProduct) {
      setMediaMode("3d");
      return;
    }
    if ((mediaMode === "3d" || mediaMode === "ped") && !activeHas3D) {
      setMediaMode(activeVideoEmbedUrl ? "video" : "standalone");
      return;
    }
    if (mediaMode === "video" && !activeVideoEmbedUrl) {
      setMediaMode(activeHas3D ? "3d" : "standalone");
      return;
    }
    if (mediaMode === "group" && !hasGroupImage) {
      setMediaMode(activeHas3D ? "3d" : activeVideoEmbedUrl ? "video" : "standalone");
    }
  }, [activeProduct, activeHas3D, activeVideoEmbedUrl, hasGroupImage, mediaMode]);

  const handleClose = useCallback(() => {
    setDirection(0);
    onSelectSlug(null);
    if (typeof window !== "undefined" && returnUrlRef.current) {
      const targetReturn = returnUrlRef.current;
      returnUrlRef.current = null;
      if (window.location.pathname + window.location.search !== targetReturn) {
        // Preserve Next.js App Router internal history.state so <Link> navigation never breaks
        window.history.replaceState(window.history.state, "", targetReturn);
      }
    }
  }, [onSelectSlug]);

  const handleOpenFullPage = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
      // Allow Ctrl/Cmd/Shift/Middle click to open in a new tab normally
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      if (typeof window === "undefined") return;
      const target = `/products/${slug}`;
      if (window.location.pathname === target && !window.location.search && !window.location.hash) {
        window.location.reload();
      } else {
        window.location.assign(target);
      }
    },
    []
  );

  const handlePrev = useCallback(() => {
    if (!hasMultiple || activeIndex < 0) return;
    const prevIdx = (activeIndex - 1 + products.length) % products.length;
    const target = products[prevIdx];
    setDirection(-1);
    onSelectSlug(target.slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(window.history.state, "", `/products/${target.slug}`);
    }
  }, [activeIndex, hasMultiple, onSelectSlug, products]);

  const handleNext = useCallback(() => {
    if (!hasMultiple || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % products.length;
    const target = products[nextIdx];
    setDirection(1);
    onSelectSlug(target.slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(window.history.state, "", `/products/${target.slug}`);
    }
  }, [activeIndex, hasMultiple, onSelectSlug, products]);

  const handlersRef = useRef({ handleClose, handlePrev, handleNext });
  handlersRef.current = { handleClose, handlePrev, handleNext };

  // Shallow URL update when modal opens (preserves Next.js App Router history.state)
  useEffect(() => {
    if (!activeProduct || typeof window === "undefined") return;

    if (!returnUrlRef.current) {
      returnUrlRef.current = window.location.pathname + window.location.search;
      const targetUrl = `/products/${activeProduct.slug}`;
      if (window.location.pathname !== targetUrl) {
        window.history.replaceState(window.history.state, "", targetUrl);
      }
    }

    const onPopState = () => {
      returnUrlRef.current = null;
      setDirection(0);
      onSelectSlug(null);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [activeProduct, onSelectSlug]);

  // Lock body scroll, trap focus, keyboard shortcuts (Esc, Left, Right).
  // Intentionally depends ONLY on `isOpen` so opening DiscordModal on top
  // never releases body scroll lock or steals focus back.
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      if (isDiscordOpenRef.current) return;
      const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      (firstFocusable ?? modalRef.current)?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Let DiscordModal handle keyboard events when it is stacked on top
      if (isDiscordOpenRef.current) return;

      if (e.key === "Escape") {
        e.preventDefault();
        handlersRef.current.handleClose();
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlersRef.current.handlePrev();
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handlersRef.current.handleNext();
        return;
      }

      if (e.key === "Tab") {
        const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !modalRef.current?.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !modalRef.current?.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(focusTimer);
      previouslyFocusedRef.current?.focus();
    };
  }, [isOpen]);

  const handleCopyProductUrl = () => {
    if (!activeProduct || typeof window === "undefined") return;
    const url = `${window.location.origin}/products/${activeProduct.slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const staggerStep = prefersReducedMotion ? 0 : 0.055;

  return (
    <AnimatePresence>
      {activeProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 lg:p-10">
          {/* Dark Blurred Backdrop */}
          <motion.div
            key="product-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25 }}
            onClick={handleClose}
            className="fixed inset-0 bg-bg/85 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Floating Prev / Next Arrows on Large Screens */}
          {hasMultiple && (
            <>
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label={t.quickView.prevProduct}
                title={t.quickView.prevProductTitle}
                className="hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-surface/90 hover:bg-surface-2 border border-border hover:border-accent/60 text-text hover:text-accent items-center justify-center shadow-glow transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronLeft className="w-6 h-6" />
              </motion.button>

              <motion.button
                type="button"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label={t.quickView.nextProduct}
                title={t.quickView.nextProductTitle}
                className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-surface/90 hover:bg-surface-2 border border-border hover:border-accent/60 text-text hover:text-accent items-center justify-center shadow-glow transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            </>
          )}

          {/* Main Modal Container */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            tabIndex={-1}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 w-full max-w-6xl max-h-[92vh] rounded-card-lg bg-surface border border-accent/25 shadow-glow-lg overflow-hidden flex flex-col focus:outline-none"
          >
            {/* Top Bar: Counter + Compact Prev/Next + Full Page + Close */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border bg-surface-2/50 shrink-0">
              <div className="flex items-center gap-2.5">
                {hasMultiple && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label={t.quickView.prevProduct}
                      className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent hover:border-accent/40 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-mono text-text-muted px-1.5">
                      {activeIndex + 1} / {products.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label={t.quickView.nextProduct}
                      className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent hover:border-accent/40 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <span className="hidden sm:inline text-xs text-text-muted">
                  {t.quickView.keyboardHint}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {editMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeProduct;
                      handleClose();
                      openEditProduct(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-glow transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>แก้ไขสินค้านี้</span>
                  </button>
                )}
                <Link
                  href={`/products/${activeProduct.slug}`}
                  onClick={(e) => handleOpenFullPage(e, activeProduct.slug)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-2 border border-border text-xs font-medium text-text-muted hover:text-accent hover:border-accent/40 transition-colors"
                >
                  <span>{t.quickView.openFullPage}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={t.quickView.closeModal}
                  className="p-2 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body: Left 3D Viewer, Right Info Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
              {/* Left Column: Shared-Element 3D Showcase + 01/G01 Image Switcher */}
              <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-3 bg-bg/40 border-b lg:border-b-0 lg:border-r border-border">
                <motion.div
                  layoutId={
                    prefersReducedMotion
                      ? undefined
                      : `${layoutPrefix}-media-${activeProduct.slug}`
                  }
                  transition={{ type: "spring", stiffness: 280, damping: 30 }}
                  className="relative w-full h-[320px] sm:h-[430px] lg:h-auto lg:flex-1 lg:min-h-[470px]"
                >
                  {mediaMode === "3d" && activeHas3D ? (
                    <Product3DViewer
                      modelUrl={activeProduct.model_url}
                      productName={activeProduct.name}
                      posterUrl={activeMedia?.standaloneUrl || activeProduct.thumbnail_url}
                      className="h-full"
                      compact
                    />
                  ) : mediaMode === "ped" && activeHas3D ? (
                    <FiveMPedPreviewViewer
                      modelUrl={activeProduct.model_url}
                      productName={activeProduct.name}
                      productSlug={activeProduct.slug}
                      productTags={activeProduct.tags}
                      categorySlug={activeProduct.category?.slug}
                      defaultGender={activeProduct.ped_gender}
                      className="h-full min-h-0"
                      compact
                    />
                  ) : mediaMode === "video" && activeVideoEmbedUrl ? (
                    <div className="relative w-full h-full min-h-[320px] sm:min-h-[430px] lg:min-h-[470px] rounded-card-lg bg-bg border border-border overflow-hidden flex flex-col">
                      <div className="px-3.5 py-2 bg-surface/90 border-b border-border flex items-center justify-between gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-text">
                          <Youtube className="w-3.5 h-3.5 text-red-400" />
                          <span>YouTube Preview · @lowpolystudio_fivem</span>
                        </span>
                        {activeVideoWatchUrl && (
                          <a
                            href={activeVideoWatchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-text-muted hover:text-red-400 transition-colors"
                          >
                            <span>{t.youtube.openOnYoutube}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <div className="relative flex-1 w-full bg-black">
                        <iframe
                          src={activeVideoEmbedUrl}
                          title={`${activeProduct.name} YouTube Preview`}
                          className="absolute inset-0 w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative w-full h-full min-h-[320px] sm:min-h-[430px] lg:min-h-[470px] rounded-card-lg bg-surface-2/70 border border-border overflow-hidden select-none [-webkit-touch-callout:none]"
                      onContextMenu={(e) => e.preventDefault()}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                    >
                      <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />
                      <div className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[11px] font-medium text-text-muted">
                        {mediaMode === "standalone" ? (
                          <>
                            <ImageIcon className="w-3.5 h-3.5 text-accent" />
                            <span>{t.product.standaloneFull}</span>
                          </>
                        ) : (
                          <>
                            <Images className="w-3.5 h-3.5 text-accent" />
                            <span>{t.product.groupFull}</span>
                          </>
                        )}
                      </div>
                      {!imageLoaded && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-2/50 pointer-events-none">
                          <div className="w-8 h-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
                        </div>
                      )}
                      <div className="absolute inset-6 sm:inset-8 pointer-events-none">
                        <Image
                          key={`${activeProduct.id}-${mediaMode}-${activeImageSrc}`}
                          src={activeImageSrc}
                          alt={
                            mediaMode === "group"
                              ? `${activeProduct.name} — รูปรวม (G01)`
                              : `${activeProduct.name} — รูปเดี่ยว (01)`
                          }
                          fill
                          priority
                          onLoad={() => setImageLoaded(true)}
                          onError={() => setImageLoaded(true)}
                          className={cn(
                            "object-contain transition-opacity duration-200",
                            imageLoaded ? "opacity-100" : "opacity-0"
                          )}
                          sizes="(max-width: 1024px) 100vw, 55vw"
                        />
                      </div>
                      <Watermark overlayOnly />
                    </div>
                  )}
                </motion.div>

                {/* 3D / Ped / YouTube / Standalone (01) / Group (G01) Switcher Strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {activeHas3D && (
                    <>
                      <button
                        type="button"
                        onClick={() => setMediaMode("3d")}
                        className={cn(
                          "shrink-0 h-11 px-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all",
                          mediaMode === "3d"
                            ? "bg-accent/15 border-accent text-accent shadow-glow"
                            : "bg-surface/75 border-border text-text-muted hover:text-text hover:border-accent/40"
                        )}
                      >
                        <Box className="w-4 h-4" />
                        <span>{t.quickView.model3dTab}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMediaMode("ped")}
                        className={cn(
                          "shrink-0 h-11 px-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all",
                          mediaMode === "ped"
                            ? "bg-accent/15 border-accent text-accent shadow-glow"
                            : "bg-surface/75 border-accent/25 text-text hover:text-accent hover:border-accent/50"
                        )}
                      >
                        <UserCheck className="w-4 h-4 text-accent" />
                        <span>{t.quickView.compareFiveMPed}</span>
                      </button>
                    </>
                  )}

                  {activeVideoEmbedUrl && (
                    <button
                      type="button"
                      onClick={() => setMediaMode("video")}
                      className={cn(
                        "shrink-0 h-11 px-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all",
                        mediaMode === "video"
                          ? "bg-red-500/15 border-red-400 text-red-300 shadow-glow"
                          : "bg-surface/75 border-red-500/25 text-text hover:text-red-300 hover:border-red-400/50"
                      )}
                    >
                      <Youtube className="w-4 h-4 text-red-400" />
                      <span>{t.youtube.videoTab}</span>
                    </button>
                  )}

                  {activeMedia && (
                    <button
                      type="button"
                      onClick={() => setMediaMode("standalone")}
                      className={cn(
                        "shrink-0 h-11 pl-1.5 pr-3 rounded-xl border flex items-center gap-2 text-xs font-medium transition-all",
                        mediaMode === "standalone"
                          ? "bg-accent/15 border-accent text-accent shadow-glow"
                          : "bg-surface/75 border-border text-text-muted hover:text-text hover:border-accent/40"
                      )}
                    >
                      <span className="relative w-8 h-8 rounded-lg overflow-hidden bg-surface-2 border border-border shrink-0">
                        <Image
                          key={`${activeProduct.id}-thumb-01-${activeMedia.standaloneUrl}`}
                          src={activeMedia.standaloneUrl}
                          alt={t.product.standaloneTag}
                          fill
                          className="object-contain p-0.5"
                          sizes="32px"
                        />
                      </span>
                      <span>{t.product.standaloneTag}</span>
                    </button>
                  )}

                  {hasGroupImage && activeMedia?.groupUrl && (
                    <button
                      type="button"
                      onClick={() => setMediaMode("group")}
                      className={cn(
                        "shrink-0 h-11 pl-1.5 pr-3 rounded-xl border flex items-center gap-2 text-xs font-medium transition-all",
                        mediaMode === "group"
                          ? "bg-accent/15 border-accent text-accent shadow-glow"
                          : "bg-surface/75 border-border text-text-muted hover:text-text hover:border-accent/40"
                      )}
                    >
                      <span className="relative w-8 h-8 rounded-lg overflow-hidden bg-surface-2 border border-border shrink-0">
                        <Image
                          key={`${activeProduct.id}-thumb-g01-${activeMedia.groupUrl}`}
                          src={activeMedia.groupUrl}
                          alt={t.product.groupTag}
                          fill
                          className="object-contain p-0.5"
                          sizes="32px"
                        />
                      </span>
                      <span>{t.product.groupTag}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Staggered Product Info with Crossfade/Slide on Prev/Next */}
              <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activeProduct.slug}
                    custom={direction}
                    variants={prefersReducedMotion ? undefined : infoSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.24,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex flex-col gap-5"
                  >
                    {/* Line 1: Category & Badge */}
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: staggerStep * 1 }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold uppercase tracking-wider">
                        {translateCategory(activeProduct.category?.slug, activeProduct.category?.name)}
                      </span>
                      {activeProduct.badge && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-accent text-white text-[11px] font-bold tracking-wider uppercase">
                          {activeProduct.badge}
                        </span>
                      )}
                      {shouldShowPedGender(activeProduct) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-2 border border-border text-text-muted text-[11px] font-medium">
                          <Users className="w-3 h-3 text-accent" />
                          <span>{formatGender(activeProduct.ped_gender)}</span>
                        </span>
                      )}
                      <span className="text-xs font-mono text-text-muted uppercase">
                        {activeProduct.item_type === "prop"
                          ? t.product.fiveMProp
                          : t.product.fiveMCloth}
                      </span>
                    </motion.div>

                    {/* Line 2: Title & Price */}
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: staggerStep * 2 }}
                    >
                      <h2
                        id="product-modal-title"
                        className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight"
                      >
                        {activeProduct.name}
                      </h2>
                      <div className="mt-2 flex flex-wrap items-baseline gap-2">
                        <span
                          className={cn(
                            "text-2xl font-extrabold",
                            activeProduct.price_mode === "contact" ||
                              (activeProduct.price_mode !== "free" &&
                                activeProduct.price_mode !== "buy" &&
                                (activeProduct.price === undefined || activeProduct.price === null))
                              ? "text-amber-300"
                              : "text-accent"
                          )}
                        >
                          {formatPriceLocalized(activeProduct.price, activeProduct.price_mode)}
                        </span>
                        {activeProduct.price_mode !== "contact" &&
                          activeProduct.price_mode !== "free" &&
                          (activeProduct.price ?? 0) > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-accent/15 border border-accent/35 text-accent text-[10px] font-bold uppercase tracking-wider">
                              {t.product.buyLabel}
                            </span>
                          )}
                        <span className="text-xs text-text-muted">{t.quickView.licenseNote}</span>
                      </div>
                    </motion.div>

                    {/* Line 3: Description */}
                    <motion.p
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: staggerStep * 3 }}
                      className="text-sm text-text-muted leading-relaxed"
                    >
                      {translateProductDescription(activeProduct.slug, activeProduct.description)}
                    </motion.p>

                    {/* Line 4: 3 Spec Highlight Cards */}
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: staggerStep * 4 }}
                      className="grid grid-cols-3 gap-2.5"
                    >
                      <div className="p-3 rounded-xl bg-surface-2/80 border border-border">
                        <Tag className="w-4 h-4 text-accent mb-1.5" />
                        <span className="block text-[11px] text-text-muted">
                          {t.quickView.category}
                        </span>
                        <span className="block text-xs font-semibold text-text mt-0.5">
                          {translateCategory(activeProduct.category?.slug, activeProduct.category?.name)}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-surface-2/80 border border-border">
                        <Cpu className="w-4 h-4 text-accent mb-1.5" />
                        <span className="block text-[11px] text-text-muted">
                          {t.quickView.polycount}
                        </span>
                        <span className="block text-xs font-semibold text-text mt-0.5">
                          {activeProduct.polycount
                            ? `${activeProduct.polycount.toLocaleString()} tris`
                            : t.quickView.optimized}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-surface-2/80 border border-border">
                        <Layers className="w-4 h-4 text-accent mb-1.5" />
                        <span className="block text-[11px] text-text-muted">
                          {t.quickView.textures}
                        </span>
                        <span className="block text-xs font-semibold text-text mt-0.5">
                          {activeProduct.texture_count
                            ? `${activeProduct.texture_count} ${t.quickView.mapsUnit}`
                            : "HD"}
                        </span>
                      </div>
                    </motion.div>

                    {/* Line 5: Tags */}
                    {activeProduct.tags && activeProduct.tags.length > 0 && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: staggerStep * 5 }}
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        <Tag className="w-3.5 h-3.5 text-text-muted mr-0.5" />
                        {activeProduct.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-[11px] text-text-muted"
                          >
                            #{tag}
                          </span>
                        ))}
                      </motion.div>
                    )}

                    {/* Line 6: Actions */}
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: staggerStep * 6 }}
                      className="pt-4 mt-1 border-t border-border flex flex-col gap-2.5"
                    >
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full justify-center shadow-glow font-semibold"
                        onClick={() =>
                          openDiscordModal({
                            name: activeProduct.name,
                            slug: activeProduct.slug,
                            price: activeProduct.price,
                          })
                        }
                      >
                        <DiscordIcon className="w-5 h-5" />
                        <span>
                          {activeProduct.price_mode === "contact" ||
                          (activeProduct.price_mode !== "free" &&
                            activeProduct.price_mode !== "buy" &&
                            (activeProduct.price === undefined || activeProduct.price === null))
                            ? t.product.inquirePrice
                            : `${t.product.buyLabel} · ${t.quickView.orderDiscord}`}
                        </span>
                      </Button>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopyProductUrl}
                          className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text flex items-center justify-center gap-1.5 transition-colors"
                        >
                          {copiedLink ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-accent" />
                              <span className="text-accent">{t.quickView.linkCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-text-muted" />
                              <span>{t.quickView.copyLink}</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${activeProduct.slug}`}
                          onClick={(e) => handleOpenFullPage(e, activeProduct.slug)}
                          className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>{t.quickView.fullDetails}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-text-muted" />
                        </Link>
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
