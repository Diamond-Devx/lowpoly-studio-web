"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  X,
  Upload,
  Box,
  Image as ImageIcon,
  Images,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertTriangle,
  Sparkles,
  Check,
  UserCheck,
  Youtube,
} from "lucide-react";
import { Category, ItemType, PedGender, PriceMode, Product, ProductImageKind } from "@/types/product";
import { saveProductAction } from "@/app/admin/actions";
import {
  deleteStorageObjectByUrl,
  uploadGlbModel,
  uploadProcessedImage,
} from "@/lib/admin/storage";
import { slugify } from "@/lib/admin/validation";
import { getProductMedia } from "@/lib/product-images";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const Product3DViewer = dynamic(
  () =>
    import("@/components/products/Product3DViewer").then((mod) => mod.Product3DViewer),
  { ssr: false }
);

const FiveMPedPreviewViewer = dynamic(
  () =>
    import("@/components/products/FiveMPedPreviewViewer").then(
      (mod) => mod.FiveMPedPreviewViewer
    ),
  { ssr: false }
);

interface ExtraImageItem {
  url: string;
  label: string;
}

interface ProductEditorModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

export function ProductEditorModal({
  product,
  categories,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const { showToast } = useAdminToast();
  const isEdit = Boolean(product);
  const resolvedMedia = product ? getProductMedia(product) : null;

  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(product?.description || "");
  const [categoryId, setCategoryId] = useState(product?.category_id || categories[0]?.id || "");
  const [pedGender, setPedGender] = useState<PedGender>(product?.ped_gender || "both");
  const [itemType, setItemType] = useState<ItemType>(product?.item_type || "prop");
  const [polycount, setPolycount] = useState(
    product?.polycount !== undefined ? String(product.polycount) : ""
  );
  const [textureCount, setTextureCount] = useState(
    product?.texture_count !== undefined ? String(product.texture_count) : ""
  );
  const [price, setPrice] = useState(product?.price !== undefined ? String(product.price) : "");
  const [priceMode, setPriceMode] = useState<PriceMode>(() => {
    if (product?.price_mode) return product.price_mode;
    if (product?.price === undefined || product?.price === null) return "contact";
    if (product.price === 0) return "free";
    return "buy";
  });
  const [badge, setBadge] = useState(product?.badge || "");
  const [tagsText, setTagsText] = useState((product?.tags || []).join(", "));
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isPublished, setIsPublished] = useState(product?.is_published ?? true);

  // Media state
  const [modelUrl, setModelUrl] = useState(product?.model_url || "");
  const [videoUrl, setVideoUrl] = useState(product?.video_url || "");
  const [previewTab, setPreviewTab] = useState<"3d" | "ped">("3d");
  const [glbWarning, setGlbWarning] = useState<string | null>(null);
  const [uploadingGlb, setUploadingGlb] = useState(false);

  const [standaloneUrl, setStandaloneUrl] = useState(
    resolvedMedia?.standaloneUrl || product?.thumbnail_url || ""
  );
  const [groupUrl, setGroupUrl] = useState(
    resolvedMedia?.groupUrl || product?.group_image_url || ""
  );
  const [extraImages, setExtraImages] = useState<ExtraImageItem[]>(() =>
    (product?.images || [])
      .filter((img) => img.kind === "gallery")
      .map((img, i) => ({ url: img.url, label: img.label || `ภาพเพิ่มเติม ${i + 1}` }))
  );

  const [burnWatermark, setBurnWatermark] = useState(true);
  const [uploadingSlot, setUploadingSlot] = useState<"01" | "G01" | "gallery" | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGlbFile = async (file: File) => {
    setUploadingGlb(true);
    setGlbWarning(null);
    try {
      const res = await uploadGlbModel(file, slug || name || "model", modelUrl || undefined);
      setModelUrl(res.publicUrl);
      if (res.warning) setGlbWarning(res.warning);
      showToast("อัปโหลดโมเดล .glb เรียบร้อยแล้ว — ดูพรีวิว 3D ด้านล่างได้เลย");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "อัปโหลด .glb ไม่สำเร็จ", "error");
    } finally {
      setUploadingGlb(false);
    }
  };

  const handleImageFile = async (file: File, slot: "01" | "G01" | "gallery") => {
    setUploadingSlot(slot);
    try {
      const previousUrl =
        slot === "01" ? standaloneUrl : slot === "G01" ? groupUrl : undefined;

      const res = await uploadProcessedImage(file, {
        prefix: slug || name || "product",
        suffixTag: slot,
        burnWatermark,
        previousUrl: previousUrl || undefined,
      });

      if (slot === "01") setStandaloneUrl(res.publicUrl);
      else if (slot === "G01") setGroupUrl(res.publicUrl);
      else {
        setExtraImages((prev) => [
          ...prev,
          { url: res.publicUrl, label: `ภาพเพิ่มเติม ${prev.length + 1}` },
        ]);
      }

      showToast(
        `อัปโหลดรูป ${slot} (WebP ${res.outputKB} KB, ลดขนาด ${res.savedPercent}%) สำเร็จ`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "อัปโหลดรูปภาพไม่สำเร็จ", "error");
    } finally {
      setUploadingSlot(null);
    }
  };

  const moveExtra = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= extraImages.length) return;
    setExtraImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeExtra = async (idx: number) => {
    const removed = extraImages[idx];
    setExtraImages((prev) => prev.filter((_, i) => i !== idx));
    if (removed) {
      await deleteStorageObjectByUrl(removed.url).catch(() => {});
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slug.trim() || slugify(name);
    if (!standaloneUrl.trim()) {
      showToast("กรุณาอัปโหลดหรือใส่ URL รูปเดี่ยว (01) ก่อนบันทึก", "error");
      return;
    }

    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const imagesPayload: {
      url: string;
      kind: ProductImageKind;
      label?: string;
      sort_order: number;
    }[] = extraImages.map((img, idx) => ({
      url: img.url,
      kind: "gallery",
      label: img.label,
      sort_order: idx + 3,
    }));

    startTransition(async () => {
      const res = await saveProductAction({
        id: product?.id || "",
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim(),
        category_id: categoryId || null,
        ped_gender: pedGender,
        item_type: itemType,
        polycount: polycount.trim() === "" ? null : Number(polycount),
        texture_count: textureCount.trim() === "" ? null : Number(textureCount),
        price:
          priceMode === "contact"
            ? null
            : priceMode === "free"
              ? 0
              : price.trim() === ""
                ? null
                : Number(price),
        price_mode: priceMode,
        badge: badge.trim() || null,
        model_url: modelUrl.trim() || null,
        video_url: videoUrl.trim() || null,
        thumbnail_url: standaloneUrl.trim(),
        group_image_url: groupUrl.trim() || null,
        images: imagesPayload,
        tags,
        is_featured: isFeatured,
        is_published: isPublished,
      });

      if (!res.ok) {
        showToast(res.message || "บันทึกสินค้าไม่สำเร็จ", "error");
        return;
      }

      showToast(res.message || "บันทึกสินค้าเรียบร้อยแล้ว");
      onSaved();
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-bg/85 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[92vh] rounded-card-lg bg-surface border border-accent/30 shadow-glow-lg flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-surface-2/50 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-extrabold text-text">
              {isEdit ? `แก้ไขสินค้า: ${product?.name}` : "เพิ่มสินค้า 3D ใหม่"}
            </h2>
            <p className="text-xs text-text-muted">
              รองรับอัปโหลด .glb พร้อมพรีวิว 3D และรูปสินค้า 2 ช่อง (01 รูปเดี่ยว + G01 รูปรวม) แปลง WebP + ฝังลายน้ำอัตโนมัติ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-2 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 flex flex-col gap-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-muted mb-1">ชื่อสินค้า *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                placeholder="เช่น Voxel Alien Companion"
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">Slug (URL) *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="voxel-alien-companion"
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-muted mb-1">หมวดหมู่</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
              >
                <option value="">-- ไม่ระบุ --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-surface">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">เพศตัวละคร (Ped Gender)</label>
              <select
                value={pedGender}
                onChange={(e) => setPedGender(e.target.value as PedGender)}
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
              >
                <option value="both" className="bg-surface">ทั้งชาย-หญิง (Both)</option>
                <option value="male" className="bg-surface">ชาย (Male)</option>
                <option value="female" className="bg-surface">หญิง (Female)</option>
              </select>
              <p className="text-[10px] text-text-muted mt-1">
                แสดงหน้าเว็บเฉพาะหมวด Fashion (ซ่อนอัตโนมัติสำหรับหมวด Models / Assets)
              </p>
            </div>

            <div>
              <label className="block text-xs text-text-muted mb-1">ประเภทไอเทม</label>
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value as ItemType)}
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
              >
                <option value="prop" className="bg-surface">FiveM Prop (Attach)</option>
                <option value="drawable" className="bg-surface">FiveM Drawable (Cloth)</option>
              </select>
            </div>
          </div>

          {/* Pricing Mode + Price */}
          <div className="p-4 rounded-2xl bg-surface-2/50 border border-border flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-text">รูปแบบการแสดงราคา (Price / Buy / ติดต่อสอบถามราคา)</label>
              <div className="inline-flex items-center p-0.5 rounded-xl bg-surface border border-border">
                <button
                  type="button"
                  onClick={() => setPriceMode("buy")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                    priceMode === "buy"
                      ? "bg-accent text-white shadow-glow"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  ระบุราคา / Buy
                </button>
                <button
                  type="button"
                  onClick={() => setPriceMode("contact")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                    priceMode === "contact"
                      ? "bg-amber-500 text-white shadow-glow"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  ติดต่อสอบถามราคา
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPriceMode("free");
                    setPrice("0");
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                    priceMode === "free"
                      ? "bg-emerald-500 text-white"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  แจกฟรี (Free)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-text-muted mb-1">
                  {priceMode === "contact"
                    ? "ราคา (โหมดติดต่อสอบถาม)"
                    : priceMode === "free"
                      ? "ราคา (แจกฟรี)"
                      : "ราคา (บาท — เว้นว่างเพื่อโชว์ Buy)"}
                </label>
                <input
                  type="number"
                  min="0"
                  disabled={priceMode !== "buy"}
                  value={priceMode === "contact" ? "" : priceMode === "free" ? "0" : price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={priceMode === "contact" ? "ติดต่อสอบถามราคา" : "420 หรือเว้นว่าง = Buy"}
                  className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Polycount (tris)</label>
                <input
                  type="number"
                  min="0"
                  value={polycount}
                  onChange={(e) => setPolycount(e.target.value)}
                  placeholder="1284"
                  className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Textures (Maps)</label>
                <input
                  type="number"
                  min="0"
                  value={textureCount}
                  onChange={(e) => setTextureCount(e.target.value)}
                  placeholder="1"
                  className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">ป้ายริบบิ้น (Badge)</label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value.toUpperCase())}
                  placeholder="NEW / HOT / EXCLUSIVE"
                  className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm font-mono uppercase text-text focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1">รายละเอียดสินค้า</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายจุดเด่น วัสดุ ความเบาของโพลีกอน และการใช้งานใน FiveM..."
              className="w-full rounded-xl bg-surface-2 border border-border p-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs text-text-muted mb-1">แท็ก (คั่นด้วยเครื่องหมายจุลภาค ,)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Alien, Voxel, Mascot, Prop"
                className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 md:pt-5">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-2 border border-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-accent w-4 h-4"
                />
                <span className="text-xs font-medium text-text">เผยแพร่หน้าเว็บ</span>
              </label>

              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-2 border border-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-accent w-4 h-4"
                />
                <span className="text-xs font-medium text-text">สินค้าแนะนำ (Featured)</span>
              </label>
            </div>
          </div>

          {/* 3D GLB Upload + Live Preview */}
          <div className="p-4 sm:p-5 rounded-2xl bg-surface-2/50 border border-border flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-text">
                <Box className="w-4 h-4 text-accent" />
                <span>ไฟล์โมเดล 3D พรีวิว (.glb)</span>
              </div>
              <span className="text-[11px] text-text-muted">
                แนะนำบีบอัด Draco ไม่เกิน 5 MB (ขีดจำกัดสูงสุด 50 MB)
              </span>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleGlbFile(file);
              }}
              className="rounded-xl border border-dashed border-accent/40 bg-surface/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <div className="text-xs text-text-muted text-center sm:text-left">
                ลากไฟล์ <code className="font-mono text-accent">.glb</code> มาวางที่นี่ หรือเลือกไฟล์เพื่ออัปโหลดเข้า Supabase Storage
              </div>
              <label className="shrink-0 inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold cursor-pointer transition-colors">
                {uploadingGlb ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                <span>{uploadingGlb ? "กำลังอัปโหลด..." : "เลือกไฟล์ .glb"}</span>
                <input
                  type="file"
                  accept=".glb,model/gltf-binary"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleGlbFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            <input
              type="text"
              value={modelUrl}
              onChange={(e) => setModelUrl(e.target.value)}
              placeholder="URL ไฟล์ .glb (หรือ path เช่น /models/Alien.glb)"
              className="w-full h-9 rounded-xl bg-surface border border-border px-3 text-xs font-mono text-text focus:outline-none focus:border-accent"
            />

            <div className="pt-2 border-t border-border/70 flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text flex items-center gap-1.5">
                <Youtube className="w-3.5 h-3.5 text-red-400" />
                <span>ลิงก์วิดีโอ YouTube พรีวิวสินค้า (ไม่บังคับ — ใส่เฉพาะสินค้าที่มีคลิปตรงชื่อ)</span>
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full h-9 rounded-xl bg-surface border border-border px-3 text-xs font-mono text-text focus:outline-none focus:border-accent"
              />
            </div>

            {glbWarning && (
              <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{glbWarning}</span>
              </div>
            )}

            {/* Live 3D Preview before saving */}
            {modelUrl && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-muted">พรีวิวโมเดลก่อนบันทึก</span>
                  <div className="inline-flex items-center p-0.5 rounded-xl bg-surface border border-border">
                    <button
                      type="button"
                      onClick={() => setPreviewTab("3d")}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors",
                        previewTab === "3d"
                          ? "bg-accent text-white shadow-glow"
                          : "text-text-muted hover:text-text"
                      )}
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>พรีวิวเดี่ยว</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab("ped")}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors",
                        previewTab === "ped"
                          ? "bg-accent text-white shadow-glow"
                          : "text-text-muted hover:text-text"
                      )}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>เทียบตัวละคร FiveM</span>
                    </button>
                  </div>
                </div>
                <div className="h-[320px] sm:h-[380px] w-full">
                  {previewTab === "3d" ? (
                    <Product3DViewer
                      modelUrl={modelUrl}
                      productName={name || "3D Preview"}
                      posterUrl={standaloneUrl || undefined}
                      className="h-full min-h-0"
                      compact
                    />
                  ) : (
                    <FiveMPedPreviewViewer
                      modelUrl={modelUrl}
                      productName={name || "3D Preview"}
                      productSlug={slug || "prop"}
                      productTags={tagsText
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)}
                      defaultGender={pedGender}
                      className="h-full min-h-0"
                      compact
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2-Slot Images Uploader (01 Standalone + G01 Group) + Extra Gallery */}
          <div className="p-4 sm:p-5 rounded-2xl bg-surface-2/50 border border-border flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-text">
                <Images className="w-4 h-4 text-accent" />
                <span>รูปภาพสินค้า (แปลง WebP อัตโนมัติ)</span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={burnWatermark}
                  onChange={(e) => setBurnWatermark(e.target.checked)}
                  className="accent-accent w-4 h-4"
                />
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                <span>ฝังลายน้ำลงไฟล์ภาพจริง (Canvas Burn-in)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Slot 1: 01 Standalone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleImageFile(f, "01");
                }}
                className="rounded-xl bg-surface/70 border border-border p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-accent" />
                    <span>รูปที่ 1: รูปเดี่ยว (01) *</span>
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold cursor-pointer">
                    {uploadingSlot === "01" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingSlot === "01" ? "กำลังแปลง..." : "อัปโหลด 01"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageFile(f, "01");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {standaloneUrl && (
                  <div className="relative h-40 rounded-lg bg-surface-2 border border-border overflow-hidden">
                    <Image
                      src={standaloneUrl}
                      alt="รูปเดี่ยว 01"
                      fill
                      className="object-contain p-2"
                      sizes="320px"
                    />
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={standaloneUrl}
                  onChange={(e) => setStandaloneUrl(e.target.value)}
                  placeholder="/images/Duck01.jpg หรือ URL หลังอัปโหลด"
                  className="w-full h-9 rounded-lg bg-surface-2 border border-border px-2.5 text-[11px] font-mono text-text focus:outline-none focus:border-accent"
                />
              </div>

              {/* Slot 2: G01 Group */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleImageFile(f, "G01");
                }}
                className="rounded-xl bg-surface/70 border border-border p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text flex items-center gap-1.5">
                    <Images className="w-3.5 h-3.5 text-accent" />
                    <span>รูปที่ 2: รูปรวม (G01)</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {groupUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          const prev = groupUrl;
                          setGroupUrl("");
                          await deleteStorageObjectByUrl(prev).catch(() => {});
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400"
                        aria-label="ลบรูปรวม"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold cursor-pointer">
                      {uploadingSlot === "G01" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingSlot === "G01" ? "กำลังแปลง..." : "อัปโหลด G01"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageFile(f, "G01");
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>

                {groupUrl ? (
                  <div className="relative h-40 rounded-lg bg-surface-2 border border-border overflow-hidden">
                    <Image
                      src={groupUrl}
                      alt="รูปรวม G01"
                      fill
                      className="object-contain p-2"
                      sizes="320px"
                    />
                  </div>
                ) : (
                  <div className="h-40 rounded-lg border border-dashed border-border flex items-center justify-center text-xs text-text-muted">
                    ยังไม่มีรูปรวม (โชว์ตอน Hover การ์ด)
                  </div>
                )}

                <input
                  type="text"
                  value={groupUrl}
                  onChange={(e) => setGroupUrl(e.target.value)}
                  placeholder="/images/DuckG01.jpg หรือ URL หลังอัปโหลด"
                  className="w-full h-9 rounded-lg bg-surface-2 border border-border px-2.5 text-[11px] font-mono text-text focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* Extra Gallery Images (optional) */}
            <div className="pt-3 border-t border-border flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-muted">
                  ภาพแกลเลอรีเพิ่มเติม ({extraImages.length} รูป, ไม่บังคับ)
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs text-text cursor-pointer">
                  {uploadingSlot === "gallery" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-accent" />
                  )}
                  <span>เพิ่มภาพแกลเลอรี</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageFile(f, "gallery");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {extraImages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {extraImages.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-surface border border-border"
                    >
                      <div className="relative w-12 h-12 rounded-lg bg-surface-2 overflow-hidden shrink-0">
                        <Image src={img.url} alt={img.label} fill className="object-contain p-1" sizes="48px" />
                      </div>
                      <input
                        type="text"
                        value={img.label}
                        onChange={(e) =>
                          setExtraImages((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                          )
                        }
                        className="flex-1 min-w-0 h-8 rounded-lg bg-surface-2 border border-border px-2 text-xs text-text"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveExtra(idx, -1)}
                        className="p-1.5 rounded-lg bg-surface-2 text-text-muted hover:text-accent disabled:opacity-30"
                        aria-label="เลื่อนขึ้น"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === extraImages.length - 1}
                        onClick={() => moveExtra(idx, 1)}
                        className="p-1.5 rounded-lg bg-surface-2 text-text-muted hover:text-accent disabled:opacity-30"
                        aria-label="เลื่อนลง"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExtra(idx)}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400"
                        aria-label="ลบรูป"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              ยกเลิก
            </Button>
            <Button
              type="submit"
              disabled={isPending || uploadingGlb || uploadingSlot !== null}
              className="shadow-glow"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isEdit ? "บันทึกการแก้ไข" : "สร้างสินค้าใหม่"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
