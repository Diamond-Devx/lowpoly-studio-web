"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Box, ChevronLeft, ChevronRight, UserCheck } from "lucide-react";
import { Product3DViewer } from "@/components/products/Product3DViewer";
import { PedGender, Product } from "@/types/product";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const FiveMPedPreviewViewer = dynamic(
  () =>
    import("@/components/products/FiveMPedPreviewViewer").then(
      (mod) => mod.FiveMPedPreviewViewer
    ),
  { ssr: false }
);

interface Hero3DViewerProps {
  showcaseProducts?: Product[];
  modelUrl?: string;
  productName?: string;
  productSlug?: string;
  productTags?: string[];
  pedGender?: PedGender;
  posterUrl?: string;
}

/**
 * Hero showcase frame wrapping Product3DViewer + FiveM Character comparison mode.
 * Supports cycling through flagship 3D models from published products & collections.
 */
export function Hero3DViewer({
  showcaseProducts,
  modelUrl = "/models/sample-prop.glb",
  productName = "Lowpoly Studio 3D Showcase",
  productSlug = "prop",
  productTags,
  pedGender = "both",
  posterUrl,
}: Hero3DViewerProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<"3d" | "ped">("3d");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = showcaseProducts && showcaseProducts.length > 0 ? showcaseProducts : [];
  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const activeProduct = items[safeIndex] ?? null;

  const activeModelUrl = activeProduct?.model_url || modelUrl;
  const activeProductName = activeProduct?.name || productName;
  const activeProductSlug = activeProduct?.slug || productSlug;
  const activeProductTags = activeProduct?.tags || productTags;
  const activeCategorySlug = activeProduct?.category?.slug;
  const activePedGender = activeProduct?.ped_gender || pedGender;
  const activePosterUrl = activeProduct?.thumbnail_url || posterUrl;
  const activeHref = activeProduct?.slug ? `/products/${activeProduct.slug}` : undefined;

  const handlePrev = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <div className="relative w-full max-w-[540px] mx-auto flex flex-col gap-3">
      <div className="relative w-full aspect-square flex items-center justify-center">
        {/* Background radial atmosphere glow (zero CSS filter: blur) */}
        <div className="absolute -inset-8 ambient-glow rounded-3xl pointer-events-none" />

        {mode === "3d" ? (
          <Product3DViewer
            modelUrl={activeModelUrl}
            productName={activeProductName}
            productHref={activeHref}
            posterUrl={activePosterUrl}
            className="w-full h-full min-h-0 rounded-3xl bg-surface/50"
            compact
          />
        ) : (
          <FiveMPedPreviewViewer
            key={activeProductSlug}
            modelUrl={activeModelUrl}
            productName={activeProductName}
            productSlug={activeProductSlug}
            productTags={activeProductTags}
            categorySlug={activeCategorySlug}
            defaultGender={activePedGender}
            className="w-full h-full min-h-0 rounded-3xl bg-surface/60"
            compact
          />
        )}
      </div>

      {/* Mode Switcher & Showcase Model Selector below Hero 3D Frame */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface/85 backdrop-blur-md border border-border shadow-card">
          <button
            type="button"
            onClick={() => setMode("3d")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all",
              mode === "3d"
                ? "bg-accent text-white shadow-glow"
                : "text-text-muted hover:text-text"
            )}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{t.productDetail.model3d}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("ped")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all",
              mode === "ped"
                ? "bg-accent text-white shadow-glow"
                : "text-text-muted hover:text-accent"
            )}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t.productDetail.compareFiveMPed}</span>
          </button>
        </div>

        {items.length > 1 && (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border shadow-card">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={t.quickView.prevProduct}
              title={t.quickView.prevProductTitle}
              className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={item.name}
                  title={item.name}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    idx === safeIndex
                      ? "w-5 bg-accent shadow-glow"
                      : "w-2 bg-text-muted/35 hover:bg-text-muted/70"
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label={t.quickView.nextProduct}
              title={t.quickView.nextProductTitle}
              className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
