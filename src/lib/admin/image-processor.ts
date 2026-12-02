"use client";

import { siteConfig } from "@/config/site";

export interface ProcessedImageResult {
  blob: Blob;
  width: number;
  height: number;
  originalBytes: number;
  outputBytes: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Browser-side image processor (SPEC Section 10):
 * - Resizes down to maxDimension (default 1400px) preserving aspect ratio
 * - Optionally burns the diagonal tiled text watermark + bottom-right logo badge into pixels
 * - Encodes as compact WebP (quality 0.86) to save Supabase free-tier storage & bandwidth
 */
export async function processImageToWebP(
  file: File,
  options?: {
    maxDimension?: number;
    quality?: number;
    burnWatermark?: boolean;
  }
): Promise<ProcessedImageResult> {
  const maxDim = options?.maxDimension ?? 1400;
  const quality = options?.quality ?? 0.86;
  const burnWatermark = options?.burnWatermark ?? true;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);

    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    if (targetW > maxDim || targetH > maxDim) {
      const ratio = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Burn subtle watermark directly into the uploaded image pixels
    if (burnWatermark && siteConfig.watermark.enabled) {
      const wmText = siteConfig.watermark.text;
      const fontSize = Math.max(12, Math.round(targetW * 0.016));

      // 1) Faint diagonal repeating text pattern
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${fontSize}px monospace`;
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate((-25 * Math.PI) / 180);
      const stepX = Math.max(220, fontSize * 15);
      const stepY = Math.max(130, fontSize * 9);
      const span = Math.max(targetW, targetH) * 1.4;
      for (let y = -span; y <= span; y += stepY) {
        for (let x = -span; x <= span; x += stepX) {
          ctx.fillText(`◆ ${wmText}`, x, y);
        }
      }
      ctx.restore();

      // 2) Corner badge (logo + text) at bottom-right
      ctx.save();
      ctx.globalAlpha = 0.45;
      const pad = Math.max(14, Math.round(targetW * 0.02));
      const badgeFontSize = Math.max(12, Math.round(targetW * 0.018));
      ctx.font = `700 ${badgeFontSize}px monospace`;
      ctx.textBaseline = "middle";
      const textWidth = ctx.measureText(wmText).width;
      const iconSize = Math.round(badgeFontSize * 1.45);
      const startX = targetW - pad - textWidth - iconSize - 8;
      const centerY = targetH - pad - iconSize / 2;

      try {
        const logoImg = await loadImageElement(siteConfig.watermark.logoPath);
        ctx.drawImage(logoImg, startX, centerY - iconSize / 2, iconSize, iconSize);
      } catch {
        // Ignore logo failure and still draw text badge
      }

      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(wmText, startX + iconSize + 8, centerY);
      ctx.restore();
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("WebP encoding failed"));
        },
        "image/webp",
        quality
      );
    });

    return {
      blob,
      width: targetW,
      height: targetH,
      originalBytes: file.size,
      outputBytes: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
