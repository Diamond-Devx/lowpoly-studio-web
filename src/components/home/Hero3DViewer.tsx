"use client";

import { Product3DViewer } from "@/components/products/Product3DViewer";

interface Hero3DViewerProps {
  modelUrl?: string;
  productName?: string;
  posterUrl?: string;
}

/**
 * Hero showcase frame wrapping the shared Product3DViewer.
 * Keeps a clean square/rounded-rectangle presentation with soft ambient glow.
 */
export function Hero3DViewer({
  modelUrl = "/models/sample-prop.glb",
  productName = "Lowpoly Studio 3D Showcase",
  posterUrl,
}: Hero3DViewerProps) {
  return (
    <div className="relative w-full max-w-[540px] aspect-square mx-auto flex items-center justify-center">
      {/* Background radial atmosphere glow (zero CSS filter: blur) */}
      <div className="absolute -inset-8 ambient-glow rounded-3xl pointer-events-none" />

      <Product3DViewer
        modelUrl={modelUrl}
        productName={productName}
        posterUrl={posterUrl}
        className="w-full h-full min-h-0 rounded-3xl bg-surface/50"
        compact
      />
    </div>
  );
}
