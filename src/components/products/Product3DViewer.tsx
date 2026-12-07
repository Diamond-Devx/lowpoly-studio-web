"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  RotateCw,
  RotateCcw,
  Maximize2,
  Minimize2,
  Box,
  Sparkles,
  Sun,
  Palette,
  Camera,
  ArrowUpRight,
} from "lucide-react";
import { Watermark } from "@/components/ui/Watermark";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface LightingPreset {
  id: string;
  label: string;
  exposure: number;
  shadowIntensity: number;
  swatchClass: string;
  glowClass: string;
}

const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: "cyber",
    label: "Studio Blue",
    exposure: 1.1,
    shadowIntensity: 1.4,
    swatchClass: "bg-accent",
    glowClass: "ambient-glow opacity-80",
  },
  {
    id: "bright",
    label: "Daylight Studio",
    exposure: 1.45,
    shadowIntensity: 1.1,
    swatchClass: "bg-sky-200",
    glowClass: "ambient-glow opacity-60",
  },
  {
    id: "dramatic",
    label: "Midnight Contrast",
    exposure: 0.85,
    shadowIntensity: 1.8,
    swatchClass: "bg-indigo-500",
    glowClass: "ambient-glow-soft opacity-90",
  },
];

interface ModelViewerElement extends HTMLElement {
  autoRotate?: boolean;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  availableVariants?: string[];
  variantName?: string | null;
  loaded?: boolean;
  modelIsVisible?: boolean;
  resetTurntableRotation?: () => void;
}

export interface Product3DViewerProps {
  modelUrl?: string;
  productName: string;
  productHref?: string;
  posterUrl?: string;
  className?: string;
  compact?: boolean;
  /** Show multi-angle 3D camera presets (Front / Side / Back / Top / Close-up) — enabled on Full Detail Page */
  showAnglePresets?: boolean;
}

type AnglePresetId = "front" | "side" | "back" | "top" | "closeup";

const CAMERA_ANGLE_ORBITS: Record<AnglePresetId, string> = {
  front: "0deg 78deg 105%",
  side: "90deg 78deg 105%",
  back: "180deg 78deg 105%",
  top: "35deg 45deg 105%",
  closeup: "18deg 74deg 68%",
};

/**
 * Interactive 3D Showcase Viewer powered by @google/model-viewer (client-only dynamic import).
 * Features:
 * - Auto-rotate with native 3s idle resume (`auto-rotate-delay`)
 * - Studio lighting, ground shadow, glowing circular pedestal
 * - Loading skeleton + real-time progress bar + smooth fade/scale reveal
 * - Toolbar: Auto-rotate toggle, Reset view, Fullscreen, glTF Variant swatches + Lighting swatches
 */
export function Product3DViewer({
  modelUrl = "/models/sample-prop.glb",
  productName,
  productHref,
  posterUrl,
  className,
  compact = false,
  showAnglePresets = false,
}: Product3DViewerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { t } = useLanguage();
  const [modelViewerReady, setModelViewerReady] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion);
  const [isInView, setIsInView] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lightingIdx, setLightingIdx] = useState(0);
  const [variants, setVariants] = useState<string[]>([]);
  const [activeVariant, setActiveVariant] = useState<string | null>(null);
  const [activeAngle, setActiveAngle] = useState<AnglePresetId | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);

  const currentLighting = LIGHTING_PRESETS[lightingIdx] ?? LIGHTING_PRESETS[0];

  // Dynamic client-only import (never SSR)
  useEffect(() => {
    let active = true;
    import("@google/model-viewer")
      .then(() => {
        if (active) setModelViewerReady(true);
      })
      .catch(() => {
        if (active) setHasError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Reset loading state whenever modelUrl changes (e.g. Prev/Next inside modal)
  useEffect(() => {
    setIsLoaded(false);
    setLoadProgress(0);
    setHasError(false);
    setVariants([]);
    setActiveVariant(null);
  }, [modelUrl]);

  // Attach model-viewer progress / load / error events
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !modelViewerReady) return;

    const handleProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ totalProgress?: number }>).detail;
      const pct = Math.round((detail?.totalProgress ?? 0) * 100);
      setLoadProgress(pct);
    };

    const handleLoad = () => {
      setIsLoaded(true);
      setLoadProgress(100);
      const list = viewer.availableVariants ?? [];
      setVariants(list);
      setActiveVariant(viewer.variantName ?? list[0] ?? null);
    };

    const handleError = (e: Event) => {
      console.warn("Product3DViewer failed to load model:", modelUrl, e);
      setHasError(true);
    };

    viewer.addEventListener("progress", handleProgress);
    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);

    // Guard against cached / fast-loading models that finish before listeners attach
    const rafId = window.requestAnimationFrame(() => {
      if (viewer.modelIsVisible && viewer.getAttribute("src") === modelUrl) {
        handleLoad();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      viewer.removeEventListener("progress", handleProgress);
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, [modelViewerReady, modelUrl]);

  // Pause auto-rotation when scrolled out of viewport to save GPU/battery
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Track fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const handleResetView = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setActiveAngle(null);
    viewer.cameraOrbit = "0deg 75deg 105%";
    viewer.cameraTarget = "auto auto auto";
    viewer.fieldOfView = "auto";
    viewer.resetTurntableRotation?.();
  };

  const handleSelectAngle = (presetId: AnglePresetId) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setAutoRotate(false);
    setActiveAngle(presetId);
    viewer.cameraOrbit = CAMERA_ANGLE_ORBITS[presetId];
    viewer.cameraTarget = "auto auto auto";
    viewer.fieldOfView = "auto";
  };

  const anglePresets: { id: AnglePresetId; label: string }[] = [
    { id: "front", label: t.viewer3d.angleFront },
    { id: "side", label: t.viewer3d.angleSide },
    { id: "back", label: t.viewer3d.angleBack },
    { id: "top", label: t.viewer3d.angleTop },
    { id: "closeup", label: t.viewer3d.angleCloseup },
  ];

  const handleToggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleSelectVariant = (variant: string) => {
    setActiveVariant(variant);
    if (viewerRef.current) {
      viewerRef.current.variantName = variant;
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-full min-h-[320px] sm:min-h-[420px] flex items-center justify-center overflow-hidden rounded-card-lg bg-surface-2/70 border border-border select-none [-webkit-touch-callout:none]",
        isFullscreen && "rounded-none bg-bg",
        className
      )}
      onContextMenu={(e) => e.preventDefault()}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Atmosphere Radial Glow (zero CSS filter: blur for smooth WebGL FPS) */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-none transition-opacity duration-500",
          currentLighting.glowClass
        )}
      />

      {/* Subtle top-left 3D interactive badge */}
      <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/80 backdrop-blur-md border border-border text-[11px] text-text-muted shadow-lg pointer-events-none">
        <Sparkles className="w-3.5 h-3.5 text-accent" />
        <span className="font-medium">{t.viewer3d.interactiveBadge}</span>
      </div>

      {/* Top-right: Color / Variant Swatches or Studio Lighting Swatches */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-surface/80 backdrop-blur-md border border-border shadow-lg">
        {variants.length > 0 ? (
          <>
            <Palette className="w-3.5 h-3.5 text-text-muted mr-0.5" />
            {variants.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleSelectVariant(v)}
                className={cn(
                  "px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors",
                  activeVariant === v
                    ? "bg-accent text-white"
                    : "text-text-muted hover:text-text hover:bg-surface-2"
                )}
              >
                {v}
              </button>
            ))}
          </>
        ) : (
          <>
            <Sun className="w-3.5 h-3.5 text-text-muted mr-0.5" aria-hidden="true" />
            {LIGHTING_PRESETS.map((preset, idx) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setLightingIdx(idx)}
                title={`${t.viewer3d.studioLightingPrefix}: ${preset.label}`}
                aria-label={`${t.viewer3d.studioLightingPrefix}: ${preset.label}`}
                className={cn(
                  "w-4 h-4 rounded-full transition-transform border",
                  preset.swatchClass,
                  lightingIdx === idx
                    ? "scale-110 border-white ring-2 ring-accent/50"
                    : "border-white/30 opacity-65 hover:opacity-100"
                )}
              />
            ))}
          </>
        )}
      </div>

      {/* Glowing Circular Pedestal under model */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-2/3 max-w-[340px] h-14 pointer-events-none z-0">
        <div className="w-full h-full rounded-full pedestal-glow" />
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-4 rounded-full border border-accent/40 pedestal-ring opacity-60" />
      </div>

      {/* Loading Skeleton + Progress Bar */}
      <AnimatePresence>
        {!isLoaded && !hasError && (
          <motion.div
            key="viewer-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.35 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-surface/75 backdrop-blur-sm"
          >
            <div className="w-16 h-16 rounded-2xl bg-surface-2 border border-border flex items-center justify-center">
              <Box className="w-8 h-8 text-accent animate-pulse" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-text-muted font-medium tracking-wide">
                {t.viewer3d.loading} {loadProgress}%
              </span>
              <div className="w-40 h-1.5 bg-surface-2 rounded-full overflow-hidden border border-border">
                <div
                  className="h-full bg-accent transition-all duration-200"
                  style={{ width: `${Math.max(10, loadProgress)}%` }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Model Viewer or Graceful Fallback */}
      {modelViewerReady && !hasError ? (
        <motion.div
          initial={false}
          animate={{
            opacity: isLoaded ? 1 : 0,
            scale: isLoaded || prefersReducedMotion ? 1 : 0.95,
          }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full h-full z-[5]"
        >
          <model-viewer
            ref={viewerRef}
            src={modelUrl}
            poster={posterUrl}
            alt={productName}
            autoplay=""
            auto-rotate={autoRotate && isInView ? "" : undefined}
            auto-rotate-delay={3000}
            rotation-per-second="22deg"
            camera-controls=""
            touch-action="pan-y"
            environment-image="neutral"
            shadow-intensity={currentLighting.shadowIntensity}
            shadow-softness="0.8"
            exposure={currentLighting.exposure}
            interaction-prompt="none"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "transparent",
              cursor: "grab",
            }}
          />
        </motion.div>
      ) : hasError ? (
        <div className="relative z-10 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center text-accent">
            <Box className="w-8 h-8" />
          </div>
          <p className="text-sm font-medium text-text">{t.viewer3d.errorTitle}</p>
          <p className="text-xs text-text-muted max-w-xs">{t.viewer3d.errorDescription}</p>
        </div>
      ) : null}

      {/* Watermark Overlay positioned above bottom toolbar */}
      <Watermark
        overlayOnly
        badgeClassName={
          showAnglePresets
            ? "bottom-28 right-4 sm:bottom-28 sm:right-5"
            : "bottom-16 right-4 sm:bottom-16 sm:right-5"
        }
      />

      {/* Multi-Angle Camera Presets Strip (Full Detail Page only) */}
      {showAnglePresets && isLoaded && !hasError && (
        <div className="absolute bottom-[66px] inset-x-3.5 z-20 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface/85 backdrop-blur-md border border-border text-[11px] text-text-muted shrink-0">
            <Camera className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline font-medium">{t.viewer3d.angleLabel}</span>
            {anglePresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectAngle(preset.id)}
                className={cn(
                  "px-2.5 py-0.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap",
                  activeAngle === preset.id
                    ? "bg-accent text-white shadow-glow"
                    : "bg-surface-2/80 text-text-muted hover:text-text hover:bg-surface-2"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Controls Toolbar */}
      <div
        className={cn(
          "absolute bottom-3.5 inset-x-3.5 z-20 flex items-center justify-between px-3 py-2 rounded-2xl bg-surface/85 backdrop-blur-md border border-border text-xs text-text-muted shadow-lg",
          compact && "py-1.5"
        )}
      >
        <div className="flex items-center gap-2 text-xs text-text font-medium truncate max-w-[58%]">
          <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
          {productHref ? (
            <Link
              href={productHref}
              className="inline-flex items-center gap-1 truncate hover:text-accent transition-colors"
              title={productName}
            >
              <span className="truncate">{productName}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-accent" />
            </Link>
          ) : (
            <span className="truncate">{productName}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            title={autoRotate ? t.viewer3d.pauseAutoRotate : t.viewer3d.enableAutoRotate}
            aria-label={autoRotate ? t.viewer3d.pauseAutoRotate : t.viewer3d.enableAutoRotate}
            aria-pressed={autoRotate}
            className={cn(
              "p-1.5 rounded-lg border transition-colors",
              autoRotate
                ? "bg-accent/20 border-accent/40 text-accent"
                : "bg-surface-2 border-border text-text-muted hover:text-text"
            )}
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetView}
            title={t.viewer3d.resetView}
            aria-label={t.viewer3d.resetView}
            className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? t.viewer3d.exitFullscreen : t.viewer3d.enterFullscreen}
            aria-label={isFullscreen ? t.viewer3d.exitFullscreen : t.viewer3d.enterFullscreen}
            className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
