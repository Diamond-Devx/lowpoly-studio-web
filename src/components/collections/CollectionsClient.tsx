"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Package, Sparkles, Disc as DiscordIcon, ArrowRight, Layers } from "lucide-react";
import { Bundle } from "@/types/product";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";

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

      {/* Bundles Grid */}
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
              bundle.cover_url || items[0]?.group_image_url || items[0]?.thumbnail_url || "/images/placeholders/cap.svg";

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
                {/* Cover Image */}
                <div
                  className="relative aspect-[16/9] w-full bg-surface-2/70 overflow-hidden flex items-center justify-center p-6 select-none [-webkit-touch-callout:none]"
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

                  {/* Top-right savings pill */}
                  {savings > 0 && (
                    <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-accent text-white text-xs font-bold shadow-glow">
                      {t.collections.savePrefix} {formatPriceLocalized(savings)}
                    </div>
                  )}

                  <Watermark overlayOnly />
                </div>

                {/* Bundle Details */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-2xl font-extrabold text-text tracking-tight group-hover:text-accent transition-colors">
                        {bundle.name}
                      </h2>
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

                    <p className="mt-3 text-sm text-text-muted leading-relaxed">
                      {translateBundleDescription(bundle.slug, bundle.description)}
                    </p>

                    {/* Included Products Preview */}
                    {items.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-border">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">
                          {t.collections.includedProducts}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {items.map((prod) => (
                            <Link
                              key={prod.id}
                              href={`/products/${prod.slug}`}
                              className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-2/70 hover:bg-surface-2 border border-border hover:border-accent/40 transition-colors group/item"
                            >
                              <div className="relative w-11 h-11 rounded-lg bg-surface border border-border overflow-hidden shrink-0">
                                <Image
                                  src={prod.thumbnail_url}
                                  alt={prod.name}
                                  fill
                                  className="object-contain p-1"
                                  sizes="44px"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-text group-hover/item:text-accent truncate transition-colors">
                                  {prod.name}
                                </div>
                                <div className="text-[11px] text-text-muted font-mono">
                                  {formatPriceLocalized(prod.price)}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CTA */}
                  <div className="pt-4 border-t border-border">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full justify-center shadow-glow font-semibold"
                      onClick={() =>
                        openDiscordModal({
                          name: `[Bundle] ${bundle.name}`,
                          slug: bundle.slug,
                          price: bundle.price,
                          urlPath: "/collections",
                        })
                      }
                    >
                      <DiscordIcon className="w-5 h-5" />
                      <span>{t.collections.orderBundleDiscord}</span>
                    </Button>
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
