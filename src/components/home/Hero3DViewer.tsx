"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Box, UserCheck } from "lucide-react";
import { Product3DViewer } from "@/components/products/Product3DViewer";
import { PedGender } from "@/types/product";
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
  modelUrl?: string;
  productName?: string;
  productSlug?: string;
  productTags?: string[];
  pedGender?: PedGender;
  posterUrl?: string;
}

/**
 * Hero showcase frame wrapping Product3DViewer + FiveM Character comparison mode.
 * Keeps a clean square/rounded-rectangle presentation with soft ambient glow.
 */
export function Hero3DViewer({
  modelUrl = "/models/sample-prop.glb",
  productName = "Lowpoly Studio 3D Showcase",
  productSlug = "prop",
  productTags,
  pedGender = "both",
  posterUrl,
}: Hero3DViewerProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<"3d" | "ped">("3d");

  return (
    <div className="relative w-full max-w-[540px] mx-auto flex flex-col gap-3">
      <div className="relative w-full aspect-square flex items-center justify-center">
        {/* Background radial atmosphere glow (zero CSS filter: blur) */}
        <div className="absolute -inset-8 ambient-glow rounded-3xl pointer-events-none" />

        {mode === "3d" ? (
          <Product3DViewer
            modelUrl={modelUrl}
            productName={productName}
            posterUrl={posterUrl}
            className="w-full h-full min-h-0 rounded-3xl bg-surface/50"
            compact
          />
        ) : (
          <FiveMPedPreviewViewer
            modelUrl={modelUrl}
            productName={productName}
            productSlug={productSlug}
            productTags={productTags}
            defaultGender={pedGender}
            className="w-full h-full min-h-0 rounded-3xl bg-surface/60"
            compact
          />
        )}
      </div>

      {/* Mode Switcher Pill below Hero 3D Frame */}
      <div className="flex items-center justify-center">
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
      </div>
    </div>
  );
}
