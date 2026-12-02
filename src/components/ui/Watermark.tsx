"use client";

import { useId } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// NOTE: Client-side deterrents only; real asset protection comes from low-res preview models, signed URLs, rate limits, and Cloudflare.

interface WatermarkProps {
  children?: React.ReactNode;
  className?: string;
  badgeClassName?: string;
  overlayOnly?: boolean;
}

const positionClasses: Record<string, string> = {
  "bottom-right": "bottom-2.5 right-2.5",
  "bottom-left": "bottom-2.5 left-2.5",
  "top-right": "top-2.5 right-2.5",
  "top-left": "top-2.5 left-2.5",
};

export function Watermark({
  children,
  className,
  badgeClassName,
  overlayOnly = false,
}: WatermarkProps) {
  const config = siteConfig.watermark;
  const id = useId();
  // Safe sanitized ID for SVG pattern URL reference
  const patternId = `watermark-tile-${id.replace(/:/g, "")}`;

  if (!config.enabled) {
    return <>{children}</>;
  }

  const overlayContent = (
    <>
      {/* (b) Faint diagonal repeating tiled pattern (~4-6% opacity) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10 overflow-hidden"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="190"
            height="110"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-25)"
          >
            {/* Minimalist low-poly diamond facet icon in tile */}
            <polygon
              points="14,52 19,45 24,52 19,59"
              className="fill-white"
              opacity="0.9"
            />
            {/* Watermark text */}
            <text
              x="30"
              y="56"
              className="fill-white font-mono text-[10px] font-bold tracking-widest uppercase"
              style={{
                textShadow: "0 1px 2px rgba(0, 0, 0, 0.75)",
              }}
            >
              {config.text}
            </text>
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#${patternId})`}
          style={{ opacity: config.tileOpacity }}
        />
      </svg>

      {/* (a) Small corner badge bottom-right (~35-45% opacity) */}
      <div
        className={cn(
          "absolute z-10 flex items-center gap-1.5 pointer-events-none select-none",
          positionClasses[config.position] || "bottom-2.5 right-2.5",
          badgeClassName
        )}
        style={{ opacity: config.badgeOpacity }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.logoPath}
          alt=""
          width={20}
          height={20}
          className="w-[19px] h-[19px] object-contain filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
          draggable={false}
        />
        <span
          className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-white uppercase drop-shadow"
          style={{
            textShadow:
              "0 1px 2px rgba(0, 0, 0, 0.9), 0 0 4px rgba(0, 0, 0, 0.7)",
          }}
        >
          {config.text}
        </span>
      </div>
    </>
  );

  if (overlayOnly || !children) {
    return overlayContent;
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden select-none [-webkit-touch-callout:none]",
        className
      )}
      onContextMenu={(e) => e.preventDefault()}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
      {overlayContent}
    </div>
  );
}
