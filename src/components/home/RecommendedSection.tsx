"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star, Layers, Activity, Images, Box } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { Product } from "@/types/product";
import type { RecommendedItem } from "@/lib/data/home";
import { getProductMedia } from "@/lib/product-images";
import { shouldShowPedGender } from "@/lib/product-category";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface RecommendedSectionProps {
  items?: RecommendedItem[];
  products?: Product[];
}

export function RecommendedSection({ items, products }: RecommendedSectionProps) {
  const {
    t,
    formatGender,
    formatPriceLocalized,
    translateCategory,
    translateProductDescription,
    translateBundleDescription,
  } = useLanguage();

  const resolvedItems: RecommendedItem[] =
    items && items.length > 0
      ? items
      : (products || []).map((product) => ({
          kind: "product" as const,
          id: product.id,
          product,
        }));

  if (resolvedItems.length === 0) {
    return null;
  }

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[520px] h-[520px] ambient-glow-soft pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-accent text-xs font-semibold uppercase tracking-widest mb-3">
            <Star className="w-3.5 h-3.5 fill-accent" />
            <span>{t.recommended.eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text">
            {t.recommended.title}
          </h2>
          <p className="mt-3 text-text-muted text-sm sm:text-base leading-relaxed">
            {t.recommended.subtitle}
          </p>
        </ScrollReveal>

        {/* Alternating Left / Right Rows */}
        <div className="flex flex-col gap-12 sm:gap-16">
          {resolvedItems.map((entry, index) => {
            const isReversed = index % 2 === 1;

            if (entry.kind === "collection") {
              const {
                bundle,
                coverUrl: coverSrc,
                itemCount,
                modelCount,
                samplePolycount: samplePoly,
                categorySlug,
                categoryName,
              } = entry;
              const detailHref = `/collections/${bundle.slug}`;

              return (
                <ScrollReveal key={entry.id} delay={0.1}>
                  <div
                    className={cn(
                      "rounded-card-lg bg-surface/60 border border-border p-6 sm:p-10 flex flex-col gap-8 items-center glass-card-hover relative overflow-hidden",
                      isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
                    )}
                  >
                    {/* Big Collection Banner Column */}
                    <Link
                      href={detailHref}
                      className="w-full lg:w-1/2 aspect-[16/10] relative rounded-card bg-surface-2/60 overflow-hidden flex items-center justify-center group p-6 select-none [-webkit-touch-callout:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      onContextMenu={(e) => e.preventDefault()}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                    >
                      <div className="absolute inset-0 bg-radial-hero opacity-25 pointer-events-none" />

                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                        className="relative w-full h-full flex items-center justify-center pointer-events-none"
                      >
                        <Image
                          src={coverSrc}
                          alt={bundle.name}
                          fill
                          draggable={false}
                          className="object-contain"
                          sizes="(max-width: 1024px) 100vw, 540px"
                        />
                      </motion.div>

                      <Watermark overlayOnly />

                      {/* Category + Collection Badges */}
                      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-surface-2/90 border border-border text-[11px] font-semibold tracking-wider text-accent uppercase">
                          {translateCategory(categorySlug, categoryName)}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-surface/85 border border-border text-[11px] font-medium text-text-muted uppercase">
                          {t.collections.collectionBadge}
                        </span>
                      </div>

                      {/* Item Count Indicator */}
                      {itemCount > 0 && (
                        <div className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[11px] font-medium text-text">
                          <Layers className="w-3.5 h-3.5 text-accent" />
                          <span>
                            {itemCount} {t.collections.itemsInBundle}
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Info Column */}
                    <div className="w-full lg:w-1/2 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-semibold text-accent tracking-widest uppercase">
                          {translateCategory(categorySlug, categoryName)} · {t.collections.collectionPack}
                        </span>

                        <Link href={detailHref} className="block group">
                          <h3 className="text-2xl sm:text-3xl font-extrabold text-text mt-2 mb-4 tracking-tight group-hover:text-accent transition-colors">
                            {bundle.name}
                          </h3>
                        </Link>

                        <p className="text-text-muted text-sm sm:text-base leading-relaxed mb-6">
                          {translateBundleDescription(bundle.slug, bundle.description)}
                        </p>

                        {/* Collection Specs Highlights */}
                        <div className="grid grid-cols-2 gap-3 mb-8">
                          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-2/50 border border-border/80">
                            <Box className="w-4 h-4 text-accent shrink-0" />
                            <div>
                              <div className="text-[10px] text-text-muted uppercase tracking-wider">
                                {t.productDetail.model3d}
                              </div>
                              <div className="text-sm font-semibold text-text">
                                {modelCount || itemCount} {t.collections.itemsInBundle}
                              </div>
                            </div>
                          </div>

                          {samplePoly && (
                            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-2/50 border border-border/80">
                              <Layers className="w-4 h-4 text-accent shrink-0" />
                              <div>
                                <div className="text-[10px] text-text-muted uppercase tracking-wider">
                                  {t.recommended.polycount}
                                </div>
                                <div className="text-sm font-semibold text-text">
                                  {samplePoly.toLocaleString()} {t.recommended.polysUnit}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom CTA Row */}
                      <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="text-xs text-text-muted block">
                            {t.recommended.startingPrice}
                          </span>
                          <span className="text-2xl font-bold text-accent">
                            {formatPriceLocalized(bundle.price, bundle.price_mode)}
                          </span>
                        </div>

                        <Link href={detailHref}>
                          <Button variant="secondary" className="group">
                            <span>{t.recommended.viewDetails}</span>
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            }

            const { product } = entry;
            const { standaloneUrl, groupUrl } = getProductMedia(product);
            const hasGroupPreview = Boolean(groupUrl && groupUrl !== standaloneUrl);

            return (
              <ScrollReveal key={entry.id} delay={0.1}>
                <div
                  className={cn(
                    "rounded-card-lg bg-surface/60 border border-border p-6 sm:p-10 flex flex-col gap-8 items-center glass-card-hover relative overflow-hidden",
                    isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
                  )}
                >
                  {/* Big Image Column (01 standalone -> hover crossfade to G01 group) */}
                  <div
                    className="w-full lg:w-1/2 aspect-[4/3] relative rounded-card bg-surface-2/60 overflow-hidden flex items-center justify-center group p-8 select-none [-webkit-touch-callout:none]"
                    onContextMenu={(e) => e.preventDefault()}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                  >
                    <div className="absolute inset-0 bg-radial-hero opacity-25 pointer-events-none" />

                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.4 }}
                      className="relative w-full h-full flex items-center justify-center pointer-events-none"
                    >
                      <Image
                        src={standaloneUrl}
                        alt={`${product.name} — รูปเดี่ยว (01)`}
                        fill
                        draggable={false}
                        className={cn(
                          "object-contain transition-opacity duration-500 motion-reduce:transition-none",
                          hasGroupPreview && "group-hover:opacity-0"
                        )}
                        sizes="(max-width: 1024px) 100vw, 500px"
                      />
                      {hasGroupPreview && groupUrl && (
                        <Image
                          src={groupUrl}
                          alt={`${product.name} — รูปรวม (G01)`}
                          fill
                          draggable={false}
                          className="object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-500 motion-reduce:transition-none"
                          sizes="(max-width: 1024px) 100vw, 500px"
                        />
                      )}
                    </motion.div>

                    <Watermark overlayOnly />

                    <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-surface-2/90 border border-border text-[11px] font-semibold tracking-wider text-accent uppercase">
                        {translateCategory(
                          product.category?.slug,
                          product.category?.name || t.recommended.featuredPropFallback
                        )}
                      </span>
                      {shouldShowPedGender(product) && (
                        <span className="px-2.5 py-1 rounded-full bg-surface/85 border border-border text-[11px] font-medium text-text-muted">
                          {formatGender(product.ped_gender)}
                        </span>
                      )}
                    </div>

                    {hasGroupPreview && (
                      <div className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[10px] font-mono text-text-muted">
                        <Images className="w-3 h-3 text-accent" />
                        <span className="group-hover:hidden">{t.recommended.standaloneBadge}</span>
                        <span className="hidden group-hover:inline text-accent font-semibold">
                          {t.recommended.groupBadge}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info Column */}
                  <div className="w-full lg:w-1/2 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-accent tracking-widest uppercase">
                        {translateCategory(
                          product.category?.slug,
                          product.category?.name || t.recommended.featuredPropFallback
                        )}
                      </span>

                      <h3 className="text-2xl sm:text-3xl font-extrabold text-text mt-2 mb-4 tracking-tight">
                        {product.name}
                      </h3>

                      <p className="text-text-muted text-sm sm:text-base leading-relaxed mb-6">
                        {translateProductDescription(product.slug, product.description)}
                      </p>

                      <div className="grid grid-cols-2 gap-3 mb-8">
                        {product.polycount && (
                          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-2/50 border border-border/80">
                            <Layers className="w-4 h-4 text-accent" />
                            <div>
                              <div className="text-[10px] text-text-muted uppercase tracking-wider">
                                {t.recommended.polycount}
                              </div>
                              <div className="text-sm font-semibold text-text">
                                {product.polycount.toLocaleString()} {t.recommended.polysUnit}
                              </div>
                            </div>
                          </div>
                        )}

                        {product.texture_count && (
                          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-2/50 border border-border/80">
                            <Activity className="w-4 h-4 text-accent" />
                            <div>
                              <div className="text-[10px] text-text-muted uppercase tracking-wider">
                                {t.recommended.textures}
                              </div>
                              <div className="text-sm font-semibold text-text">
                                {product.texture_count} {t.recommended.mapsHdUnit}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-xs text-text-muted block">
                          {t.recommended.startingPrice}
                        </span>
                        <span className="text-2xl font-bold text-accent">
                          {formatPriceLocalized(product.price, product.price_mode)}
                        </span>
                      </div>

                      <Link href={`/products/${product.slug}`}>
                        <Button variant="secondary" className="group">
                          <span>{t.recommended.viewDetails}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
