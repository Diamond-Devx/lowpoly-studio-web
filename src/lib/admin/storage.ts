"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseUrl } from "@/lib/supabase/config";
import { processImageToWebP } from "./image-processor";

export const GLB_WARN_BYTES = 5 * 1024 * 1024; // 5 MB recommended max
export const GLB_MAX_BYTES = 50 * 1024 * 1024; // 50 MB Supabase free-tier hard limit
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB source limit before WebP compression

function sanitizeFilenameSegment(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "asset";
}

/**
 * Extracts the storage bucket + object path if the URL belongs to this project's Supabase Storage.
 */
export function parseOwnedStorageUrl(url?: string | null): { bucket: string; path: string } | null {
  if (!url) return null;
  const baseUrl = getSupabaseUrl().replace(/\/$/, "");
  if (!baseUrl || !url.startsWith(`${baseUrl}/storage/v1/object/public/`)) {
    return null;
  }
  const rest = url.slice(`${baseUrl}/storage/v1/object/public/`.length);
  const slashIdx = rest.indexOf("/");
  if (slashIdx <= 0) return null;
  return {
    bucket: rest.slice(0, slashIdx),
    path: decodeURIComponent(rest.slice(slashIdx + 1)),
  };
}

export async function deleteStorageObjectByUrl(url?: string | null): Promise<void> {
  const parsed = parseOwnedStorageUrl(url);
  if (!parsed) return;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.storage.from(parsed.bucket).remove([parsed.path]);
}

export async function uploadGlbModel(
  file: File,
  slugHint: string,
  previousUrl?: string | null
): Promise<{ publicUrl: string; warning?: string }> {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith(".glb")) {
    throw new Error("รองรับเฉพาะไฟล์โมเดลนามสกุล .glb เท่านั้น");
  }
  if (file.size > GLB_MAX_BYTES) {
    throw new Error("ไฟล์ .glb ใหญ่เกิน 50 MB (เกินขีดจำกัด Supabase Free Tier) กรุณาบีบอัดด้วย Draco ก่อนอัปโหลด");
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("ยังไม่ได้ตั้งค่า Supabase ใน .env.local");
  }

  const warning =
    file.size > GLB_WARN_BYTES
      ? `ไฟล์มีขนาด ${(file.size / 1024 / 1024).toFixed(1)} MB (แนะนำไม่เกิน 5 MB เพื่อความเร็วในการโหลดบนเว็บ)`
      : undefined;

  const safeSlug = sanitizeFilenameSegment(slugHint || file.name);
  const path = `${safeSlug}-${Date.now()}.glb`;

  const { error } = await supabase.storage.from("models").upload(path, file, {
    contentType: "model/gltf-binary",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`อัปโหลดโมเดลไม่สำเร็จ: ${error.message}`);
  }

  const { data } = supabase.storage.from("models").getPublicUrl(path);

  // Clean up previous owned model file on replace
  if (previousUrl && previousUrl !== data.publicUrl) {
    await deleteStorageObjectByUrl(previousUrl).catch(() => {});
  }

  return { publicUrl: data.publicUrl, warning };
}

export async function uploadProcessedImage(
  file: File,
  options: {
    prefix: string;
    suffixTag?: "01" | "G01" | "cover" | "gallery";
    burnWatermark?: boolean;
    previousUrl?: string | null;
  }
): Promise<{ publicUrl: string; savedPercent: number; outputKB: number }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("รองรับเฉพาะไฟล์รูปภาพ (PNG, JPG, WebP)");
  }
  if (file.size > IMAGE_MAX_BYTES) {
    throw new Error("ไฟล์รูปต้นฉบับใหญ่เกิน 10 MB");
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("ยังไม่ได้ตั้งค่า Supabase ใน .env.local");
  }

  const processed = await processImageToWebP(file, {
    maxDimension: 1400,
    quality: 0.86,
    burnWatermark: options.burnWatermark ?? true,
  });

  const safePrefix = sanitizeFilenameSegment(options.prefix || file.name);
  const tag = options.suffixTag ? `-${options.suffixTag}` : "";
  const path = `${safePrefix}${tag}-${Date.now()}.webp`;

  const { error } = await supabase.storage.from("images").upload(path, processed.blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`อัปโหลดรูปภาพไม่สำเร็จ: ${error.message}`);
  }

  const { data } = supabase.storage.from("images").getPublicUrl(path);

  if (options.previousUrl && options.previousUrl !== data.publicUrl) {
    await deleteStorageObjectByUrl(options.previousUrl).catch(() => {});
  }

  const savedPercent =
    processed.originalBytes > 0
      ? Math.max(0, Math.round((1 - processed.outputBytes / processed.originalBytes) * 100))
      : 0;

  return {
    publicUrl: data.publicUrl,
    savedPercent,
    outputKB: Math.round(processed.outputBytes / 1024),
  };
}
