"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Package,
  Sparkles,
  Disc as DiscordIcon,
  ArrowRight,
  Layers,
  Youtube,
  ExternalLink,
  Eye,
} from "lucide-react";
import { Bundle } from "@/types/product";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { getDefaultMatchedVideo } from "@/lib/youtube";

interface CollectionsClientProps {
  bundles: Bundle[];
}

export function CollectionsClient({ bundles }: CollectionsClientProps) {
  const prefersReducedMotion = useReducedMotion();
  const { openDiscordModal } = useDiscordModal();
  const { t, formatPriceLocalized, translateBundleDescription } = useLanguage();

  return (
    <div className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Ambient Background Glow */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[840px] h-[460px] ambient-glow-soft pointer-events-none -z-10" />

      {/* Header */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-accent text-xs font-semibold uppercase tracking-widest mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.collections.eyebrow}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text">
            {t.collections.titlePrefix}{" "}
            <span className="text-accent">{t.collections.titleAccent}</span>
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-text-muted max-w-2xl">
            {t.collections.subtitle}
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors self-start md:self-auto"
        >
          <span>{t.collections.browseIndividual}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Bundles Grid (Clean cards — click into /collections/[slug] to view full details & individual items) */}
      {bundles.length === 0 ? (
        <div className="glass-card rounded-card-lg p-14 text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-accent">
            <Package className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-text">{t.collections.emptyTitle}</h2>
          <p className="text-sm text-text-muted max-w-md">{t.collections.emptyDescription}</p>
          <Link href="/products" className="mt-2">
            <Button variant="primary">{t.collections.exploreAllProducts}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {bundles.map((bundle, idx) => {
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
            const detailHref = `/collections/${bundle.slug}`;

            return (
              <motion.article
                key={bundle.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.35,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                }}
                className="group rounded-card-lg bg-surface/80 border border-border hover:border-accent/50 hover:shadow-glow transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Clickable Cover Image -> /collections/[slug] */}
                <Link
                  href={detailHref}
                  className="relative aspect-[16/9] w-full bg-surface-2/70 overflow-hidden flex items-center justify-center p-6 select-none [-webkit-touch-callout:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />
                  <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none pointer-events-none">
                    <Image
                      src={coverSrc}
                      alt={bundle.name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>

                  {/* Top-left item count badge */}
                  <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-xs font-medium text-text">
                    <Layers className="w-3.5 h-3.5 text-accent" />
                    <span>
                      {items.length} {t.collections.itemsInBundle}
                    </span>
                  </div>

                  {/* Top-right savings pill or view-inside cue */}
                  {savings > 0 ? (
                    <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-accent text-white text-xs font-bold shadow-glow">
                      {t.collections.savePrefix} {formatPriceLocalized(savings)}
                    </div>
                  ) : (
                    <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[11px] font-medium text-text-muted group-hover:text-accent group-hover:border-accent/40 transition-colors">
                      <Eye className="w-3.5 h-3.5 text-accent" />
                      <span>ดูสินค้าในชุด</span>
                    </div>
                  )}

                  <Watermark overlayOnly />
                </Link>

                {/* Bundle Summary (Clean — child products hidden until clicked into /collections/[slug]) */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <Link
                        href={detailHref}
                        className="text-2xl font-extrabold text-text tracking-tight group-hover:text-accent transition-colors"
                      >
                        {bundle.name}
                      </Link>
                      <div className="text-right shrink-0">
                        {savings > 0 && (
                          <span className="block text-xs text-text-muted line-through">
                            {formatPriceLocalized(individualSum)}
                          </span>
                        )}
                        <span className="text-xl sm:text-2xl font-extrabold text-accent">
                          {bundle.price !== undefined
                            ? formatPriceLocalized(bundle.price)
                            : t.product.inquirePrice}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-text-muted leading-relaxed line-clamp-3">
                      {translateBundleDescription(bundle.slug, bundle.description)}
                    </p>
                  </div>

                  {/* CTAs */}
                  <div className="pt-4 border-t border-border flex flex-col gap-2.5">
                    <Link
                      href={detailHref}
                      className="w-full h-11 rounded-full bg-accent hover:bg-accent-hover text-white text-sm font-semibold shadow-glow flex items-center justify-center gap-2 transition-colors"
                    >
                      <Layers className="w-4 h-4" />
                      <span>
                        ดูรายละเอียดและสินค้าในชุด{items.length > 0 ? ` (${items.length} ชิ้น)` : ""}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          openDiscordModal({
                            name: `[Bundle] ${bundle.name}`,
                            slug: bundle.slug,
                            price: bundle.price,
                            urlPath: detailHref,
                          })
                        }
                        className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text hover:text-accent flex items-center justify-center gap-2 transition-colors"
                      >
                        <DiscordIcon className="w-4 h-4 text-accent" />
                        <span>สั่งซื้อทาง Discord</span>
                      </button>

                      {matchedVideo ? (
                        <a
                          href={matchedVideo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-10 px-4 rounded-full bg-surface-2 hover:bg-red-500/15 border border-border hover:border-red-500/45 text-xs font-semibold text-text hover:text-red-300 flex items-center justify-center gap-2 transition-colors"
                        >
                          <Youtube className="w-4 h-4 text-red-400" />
                          <span>คลิป YouTube ({matchedVideo.duration})</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                      ) : (
                        <Link
                          href={detailHref}
                          className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text-muted hover:text-text flex items-center justify-center gap-2 transition-colors"
                        >
                          <span>เปิดดูทั้งหมด</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
