"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronRight,
  ArrowLeft,
  Layers,
  Disc as DiscordIcon,
  Youtube,
  ExternalLink,
  Copy,
  Check,
  Box,
  Sparkles,
  Image as ImageIcon,
  ArrowUpRight,
  Pencil,
} from "lucide-react";
import { Bundle } from "@/types/product";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import {
  YOUTUBE_CHANNEL_URL,
  getDefaultMatchedVideo,
  getYouTubeEmbedUrl,
} from "@/lib/youtube";
import { cn } from "@/lib/utils";

interface CollectionDetailClientProps {
  bundle: Bundle;
}

export function CollectionDetailClient({ bundle }: CollectionDetailClientProps) {
  const prefersReducedMotion = useReducedMotion();
  const { openDiscordModal } = useDiscordModal();
  const { editMode } = useAuth();
  const {
    t,
    formatPriceLocalized,
    translateBundleDescription,
    translateProductDescription,
  } = useLanguage();

  const items = bundle.products || [];
  const individualSum = items.reduce((sum, p) => sum + (p.price || 0), 0);
  const savings =
    bundle.price && individualSum > bundle.price ? individualSum - bundle.price : 0;
  const coverSrc =
    bundle.cover_url ||
    items[0]?.group_image_url ||
    items[0]?.thumbnail_url ||
    "/images/placeholders/cap.svg";

  const matchedVideo = getDefaultMatchedVideo(bundle.slug, bundle.name);
  const videoEmbedUrl = getYouTubeEmbedUrl(matchedVideo?.url);

  const [mediaTab, setMediaTab] = useState<"banner" | "video">("banner");
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyUrl = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  return (
    <div className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Ambient Background Glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[880px] h-[520px] ambient-glow-soft pointer-events-none -z-10" />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-text-muted"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-accent transition-colors">
              {t.nav.home}
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </li>
          <li>
            <Link href="/products" className="hover:text-accent transition-colors">
              {t.nav.products}
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </li>
          <li className="text-text font-medium truncate max-w-[220px] sm:max-w-sm" aria-current="page">
            {bundle.name}
          </li>
        </ol>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.collections.backToProducts}</span>
        </Link>
      </nav>

      {/* Top Split: Banner / YouTube Left + Collection Info Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[16/9] w-full rounded-card-lg bg-surface-2/70 border border-border overflow-hidden">
            {mediaTab === "video" && videoEmbedUrl ? (
              <div className="relative w-full h-full flex flex-col bg-bg">
                <div className="px-4 py-2 bg-surface/90 border-b border-border flex items-center justify-between gap-2 shrink-0">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-text">
                    <Youtube className="w-4 h-4 text-red-400" />
                    <span>{t.youtube.previewHeader}</span>
                  </span>
                  {matchedVideo && (
                    <a
                      href={matchedVideo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-text-muted hover:text-red-400 transition-colors"
                    >
                      <span>{t.youtube.openOnYoutube}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="relative flex-1 w-full bg-black">
                  <iframe
                    src={videoEmbedUrl}
                    title={`${bundle.name} YouTube Preview`}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            ) : (
              <div
                className="relative w-full h-full flex items-center justify-center p-5 select-none [-webkit-touch-callout:none]"
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />
                <div className="relative w-full h-full pointer-events-none">
                  <Image
                    src={coverSrc}
                    alt={bundle.name}
                    fill
                    priority
                    className="object-contain"
                    sizes="(max-width: 1024px) 100vw, 60vw"
                  />
                </div>
                <Watermark overlayOnly />
              </div>
            )}
          </div>

          {/* Media Switcher Strip */}
          {videoEmbedUrl && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMediaTab("banner")}
                className={cn(
                  "h-11 px-4 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all",
                  mediaTab === "banner"
                    ? "bg-accent/15 border-accent text-accent shadow-glow"
                    : "bg-surface/70 border-border text-text-muted hover:text-text hover:border-accent/40"
                )}
              >
                <ImageIcon className="w-4 h-4" />
                <span>{t.collections.collectionBannerTab}</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaTab("video")}
                className={cn(
                  "h-11 px-4 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all",
                  mediaTab === "video"
                    ? "bg-red-500/15 border-red-400 text-red-300 shadow-glow"
                    : "bg-surface/70 border-red-500/25 text-text hover:text-red-300 hover:border-red-400/50"
                )}
              >
                <Youtube className="w-4 h-4 text-red-400" />
                <span>
                  {t.youtube.videoTab} ({matchedVideo?.duration})
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Collection Summary & Order Actions */}
        <div className="lg:col-span-5 glass-card rounded-card-lg p-6 sm:p-8 flex flex-col gap-5">
          {editMode && (
            <Link
              href="/admin/bundles"
              className="w-full py-2.5 px-4 rounded-2xl bg-accent/15 hover:bg-accent/25 border border-accent/45 text-accent text-xs font-semibold flex items-center justify-center gap-2 shadow-glow transition-colors"
            >
              <Pencil className="w-4 h-4" />
              <span>แก้ไขคอลเลกชันนี้ (ราคา / ชื่อ / สินค้าในชุด)</span>
            </Link>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.collections.collectionPack}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-2 border border-border text-text text-xs font-medium">
                <Layers className="w-3.5 h-3.5 text-accent" />
                <span>
                  {items.length} {t.collections.itemsInBundle}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
              {bundle.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-accent">
                {bundle.price !== undefined
                  ? formatPriceLocalized(bundle.price)
                  : t.product.inquirePrice}
              </span>
              {savings > 0 && (
                <>
                  <span className="text-sm text-text-muted line-through">
                    {formatPriceLocalized(individualSum)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/35 text-accent text-xs font-bold">
                    {t.collections.savePrefix} {formatPriceLocalized(savings)}
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-text-muted leading-relaxed">
            {translateBundleDescription(bundle.slug, bundle.description)}
          </p>

          <div className="pt-3 border-t border-border flex flex-col gap-2.5">
            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center shadow-glow-lg font-semibold"
              onClick={() =>
                openDiscordModal({
                  name: `[Bundle] ${bundle.name}`,
                  slug: bundle.slug,
                  price: bundle.price,
                  urlPath: `/collections/${bundle.slug}`,
                })
              }
            >
              <DiscordIcon className="w-5 h-5" />
              <span>{t.collections.orderBundleDiscord}</span>
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-accent" />
                    <span className="text-accent">{t.productDetail.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-text-muted" />
                    <span>{t.collections.copyCollectionLink}</span>
                  </>
                )}
              </button>

              <a
                href={matchedVideo?.url || YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-full bg-surface-2 hover:bg-red-500/15 border border-border hover:border-red-500/45 text-xs font-medium text-text hover:text-red-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Youtube className="w-3.5 h-3.5 text-red-400" />
                <span>{matchedVideo ? t.youtube.openOnYoutube : "YouTube"}</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Individual Items Inside This Collection */}
      <section className="mt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-xs font-semibold text-accent uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>ITEMS IN THIS COLLECTION</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-text mt-1">
              {t.collections.itemsInThisCollection} ({items.length})
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {t.collections.itemsInThisCollectionDesc}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="glass-card rounded-card-lg p-10 text-center text-sm text-text-muted">
            {t.collections.emptyItems}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((prod, idx) => {
              const has3D = Boolean(prod.model_url?.trim());
              return (
                <motion.div
                  key={prod.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.28,
                    delay: prefersReducedMotion ? 0 : Math.min(idx * 0.03, 0.3),
                  }}
                >
                  <Link
                    href={`/products/${prod.slug}`}
                    className="group h-full rounded-card-lg bg-surface/80 border border-border hover:border-accent/50 hover:shadow-glow transition-all duration-300 overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div
                      className="relative aspect-[4/5] w-full bg-surface-2/70 overflow-hidden flex items-center justify-center p-4 select-none [-webkit-touch-callout:none]"
                      onContextMenu={(e) => e.preventDefault()}
                    >
                      <div className="absolute inset-0 bg-radial-hero opacity-25 pointer-events-none" />
                      <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none pointer-events-none">
                        <Image
                          src={prod.thumbnail_url}
                          alt={prod.name}
                          fill
                          className="object-contain"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      </div>

                      <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[10px] font-semibold text-text-muted group-hover:text-accent group-hover:border-accent/40 transition-colors">
                        {has3D ? (
                          <>
                            <Box className="w-3 h-3 text-accent" />
                            <span>{t.collections.pedPreview}</span>
                          </>
                        ) : (
                          <>
                            <Youtube className="w-3 h-3 text-red-400" />
                            <span>{t.collections.fxPreview}</span>
                          </>
                        )}
                      </div>

                      <Watermark overlayOnly />
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-text group-hover:text-accent transition-colors line-clamp-2">
                          {prod.name}
                        </h3>
                        <p className="text-[11px] text-text-muted mt-1 line-clamp-2 leading-relaxed">
                          {translateProductDescription(prod.slug, prod.description)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                        <span className="font-mono text-[11px] text-text-muted">
                          {prod.polycount
                            ? `${prod.polycount.toLocaleString()} tris`
                            : t.collections.particleFx}
                        </span>
                        <span className="inline-flex items-center gap-1 text-accent font-semibold">
                          <span>{t.collections.viewIndividualItem}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
