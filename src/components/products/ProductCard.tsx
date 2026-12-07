"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Box, Images, Pencil } from "lucide-react";
import { Watermark } from "@/components/ui/Watermark";
import { Product } from "@/types/product";
import { getProductMedia } from "@/lib/product-images";
import { shouldShowPedGender } from "@/lib/product-category";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useAdminEdit } from "@/context/AdminEditContext";

interface ProductCardProps {
  product: Product;
  layoutPrefix?: string;
  onSelect?: (product: Product) => void;
  className?: string;
  /** Enlarged widescreen card presentation matching Collection showcase cards */
  large?: boolean;
}

/**
 * Static-thumbnail product card (NEVER mounts 3D viewer on the grid for performance).
 * Supports shared-element Framer Motion `layoutId` into ProductQuickViewModal.
 */
export function ProductCard({
  product,
  layoutPrefix = "catalog",
  onSelect,
  className,
  large = false,
}: ProductCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const { editMode } = useAuth();
  const { openEditProduct } = useAdminEdit();
  const {
    t,
    formatGender,
    formatPriceLocalized,
    translateCategory,
    translateProductDescription,
  } = useLanguage();
  const showPedGender = shouldShowPedGender(product);
  const { standaloneUrl, groupUrl } = getProductMedia(product);
  const hasGroupPreview = Boolean(groupUrl && groupUrl !== standaloneUrl);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow Ctrl/Cmd/Shift/Middle click to open the full detail page in a new tab
    if (!onSelect || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onSelect(product);
  };

  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.32, ease: [0.16, 1, 0.3, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      className={cn("h-full relative", className)}
    >
      {editMode && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditProduct(product);
          }}
          className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-glow border border-white/20 transition-transform hover:scale-105"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>แก้ไข</span>
        </button>
      )}
      <Link
        href={`/products/${product.slug}`}
        onClick={handleClick}
        className="group relative rounded-card-lg bg-surface/75 border border-border hover:border-accent/50 hover:shadow-glow transition-all duration-300 overflow-hidden flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {/* Diagonal Ribbon top-right */}
        {product.badge && (
          <div className="ribbon-wrapper z-20">
            <div className="ribbon">{product.badge}</div>
          </div>
        )}

        {/* Shared-element Media Wrapper (static thumbnail only) */}
        <motion.div
          layoutId={prefersReducedMotion ? undefined : `${layoutPrefix}-media-${product.slug}`}
          className={cn(
            "relative w-full bg-surface-2/65 overflow-hidden flex items-center justify-center p-6 select-none [-webkit-touch-callout:none]",
            large ? "aspect-[16/9]" : "aspect-square"
          )}
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
        >
          {/* Subtle inner radial glow */}
          <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />

          {/* Thumbnail: Standalone (*01) default + smooth hover crossfade to Group (*G01) */}
          <div className="relative w-full h-full transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none pointer-events-none">
            <Image
              src={standaloneUrl}
              alt={`${product.name} — รูปเดี่ยว (01)`}
              fill
              draggable={false}
              className={cn(
                "object-contain transition-opacity duration-500 motion-reduce:transition-none",
                hasGroupPreview && "group-hover:opacity-0"
              )}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            {hasGroupPreview && groupUrl && (
              <Image
                src={groupUrl}
                alt={`${product.name} — รูปรวม (G01)`}
                fill
                draggable={false}
                className="object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-500 motion-reduce:transition-none"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            )}
          </div>

          {/* Hover 3D Preview Pill */}
          <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[11px] font-medium text-text-muted group-hover:text-accent group-hover:border-accent/40 transition-colors">
            <Box className="w-3.5 h-3.5 text-accent" />
            <span>{t.product.preview3d}</span>
          </div>

          {/* 01 / G01 Dual-Image Indicator (bottom-left) */}
          {hasGroupPreview && (
            <div className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[10px] font-mono text-text-muted">
              <Images className="w-3 h-3 text-accent" />
              <span className="group-hover:hidden">{t.product.standaloneShort}</span>
              <span className="hidden group-hover:inline text-accent font-semibold">
                {t.product.groupShort}
              </span>
            </div>
          )}

          {/* Watermark Overlay */}
          <Watermark overlayOnly />
        </motion.div>

        {/* Card Info */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/25 text-[11px] font-semibold text-accent tracking-wider uppercase truncate">
                {translateCategory(product.category?.slug, product.category?.name)}
              </span>
              {showPedGender && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-[11px] font-medium text-text-muted shrink-0">
                  {formatGender(product.ped_gender)}
                </span>
              )}
            </div>

            <h3
              className={cn(
                "font-extrabold text-text mt-2 group-hover:text-accent transition-colors",
                large ? "text-xl sm:text-2xl leading-snug" : "text-lg line-clamp-1"
              )}
            >
              {product.name}
            </h3>

            <p
              className={cn(
                "text-text-muted mt-2 leading-relaxed",
                large ? "text-sm line-clamp-3" : "text-xs line-clamp-2"
              )}
            >
              {translateProductDescription(product.slug, product.description)}
            </p>
          </div>

          {/* Bottom Price-Bar Strip: type/polycount left, price/Buy/Contact right */}
          <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 text-xs text-text-muted font-mono uppercase min-w-0 truncate">
              <span>{product.item_type === "prop" ? t.product.fiveMProp : t.product.fiveMCloth}</span>
              {product.polycount && (
                <>
                  <span className="opacity-40">•</span>
                  <span>{product.polycount.toLocaleString()} tris</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {product.price_mode === "contact" ||
              (product.price_mode !== "free" &&
                product.price_mode !== "buy" &&
                (product.price === undefined || product.price === null)) ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold whitespace-nowrap">
                  {t.product.inquirePrice}
                </span>
              ) : (
                <>
                  <span className={cn("font-extrabold text-accent", large ? "text-xl sm:text-2xl" : "text-base")}>
                    {formatPriceLocalized(product.price, product.price_mode)}
                  </span>
                  {product.price_mode !== "free" && (product.price ?? 0) > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-accent/15 border border-accent/35 text-accent text-[10px] font-bold uppercase tracking-wider">
                      {t.product.buyLabel}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
