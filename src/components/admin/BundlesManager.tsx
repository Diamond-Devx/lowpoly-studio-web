"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Upload, Package, Loader2, X, Check } from "lucide-react";
import { Bundle, PriceMode, Product } from "@/types/product";
import { deleteBundleAction, saveBundleAction } from "@/app/admin/actions";
import { uploadProcessedImage } from "@/lib/admin/storage";
import { slugify } from "@/lib/admin/validation";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";
import { formatPrice, cn } from "@/lib/utils";

interface BundlesManagerProps {
  initialBundles: Bundle[];
  allProducts: Product[];
}

export function BundlesManager({ initialBundles, allProducts }: BundlesManagerProps) {
  const { showToast } = useAdminToast();
  const [bundles, setBundles] = useState<Bundle[]>(initialBundles);
  const [editing, setEditing] = useState<Bundle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [price, setPrice] = useState("");
  const [priceMode, setPriceMode] = useState<PriceMode>("buy");
  const [isPublished, setIsPublished] = useState(true);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isPending, startTransition] = useTransition();

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setCoverUrl("");
    setPrice("");
    setPriceMode("buy");
    setIsPublished(true);
    setSelectedProductIds([]);
    setModalOpen(true);
  };

  const openEdit = (bundle: Bundle) => {
    setEditing(bundle);
    setName(bundle.name);
    setSlug(bundle.slug);
    setDescription(bundle.description);
    setCoverUrl(bundle.cover_url || "");
    setPrice(bundle.price !== undefined ? String(bundle.price) : "");
    setPriceMode(
      bundle.price_mode ||
        (bundle.price === undefined || bundle.price === null
          ? "contact"
          : bundle.price === 0
            ? "free"
            : "buy")
    );
    setIsPublished(bundle.is_published);
    setSelectedProductIds((bundle.products || []).map((p) => p.id));
    setModalOpen(true);
  };

  const toggleProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUploadCover = async (file: File) => {
    setUploadingCover(true);
    try {
      const res = await uploadProcessedImage(file, {
        prefix: slug || name || "bundle",
        suffixTag: "cover",
        burnWatermark: true,
        previousUrl: coverUrl || undefined,
      });
      setCoverUrl(res.publicUrl);
      showToast(`อัปโหลดปก WebP แล้ว (${res.outputKB} KB, ลดลง ${res.savedPercent}%)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "อัปโหลดปกไม่สำเร็จ", "error");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveBundleAction({
        id: editing?.id || "",
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
        cover_url: coverUrl.trim() || null,
        price:
          priceMode === "contact"
            ? null
            : priceMode === "free"
              ? 0
              : price.trim() === ""
                ? null
                : Number(price),
        price_mode: priceMode,
        is_published: isPublished,
        product_ids: selectedProductIds,
      });
      if (!res.ok) {
        showToast(res.message || "บันทึกคอลเลกชันไม่สำเร็จ", "error");
        return;
      }
      showToast(res.message || "บันทึกคอลเลกชันเรียบร้อยแล้ว");
      setModalOpen(false);
      window.location.reload();
    });
  };

  const handleDelete = (bundle: Bundle) => {
    if (!window.confirm(`ยืนยันลบชุดสินค้า "${bundle.name}" ?`)) return;
    startTransition(async () => {
      const res = await deleteBundleAction(bundle.id);
      if (!res.ok) {
        showToast(res.message || "ลบไม่สำเร็จ", "error");
        return;
      }
      setBundles((prev) => prev.filter((b) => b.id !== bundle.id));
      showToast("ลบคอลเลกชันแล้ว");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">จัดการคอลเลกชัน (Bundles)</h1>
          <p className="text-sm text-text-muted mt-1">
            สร้างชุดสินค้าแพ็กสุดคุ้ม อัปโหลดภาพปก และเลือกสินค้าที่อยู่ในชุดสำหรับหน้า /collections
          </p>
        </div>
        <Button onClick={openCreate} className="self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>สร้างคอลเลกชันใหม่</span>
        </Button>
      </div>

      {/* Bundles List */}
      {bundles.length === 0 ? (
        <div className="glass-card rounded-card-lg p-12 text-center text-sm text-text-muted flex flex-col items-center gap-3">
          <Package className="w-8 h-8 text-accent" />
          <span>ยังไม่มีชุดสินค้าในฐานข้อมูล กดปุ่ม &quot;สร้างคอลเลกชันใหม่&quot; เพื่อเริ่มได้เลย</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bundles.map((bundle) => (
            <div
              key={bundle.id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] bg-surface-2 border-b border-border">
                  {bundle.cover_url ? (
                    <Image
                      src={bundle.cover_url}
                      alt={bundle.name}
                      fill
                      className="object-contain p-4"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted">
                      <Package className="w-10 h-10 opacity-40" />
                    </div>
                  )}
                  <span
                    className={cn(
                      "absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-medium border",
                      bundle.is_published
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                        : "bg-surface/90 border-border text-text-muted"
                    )}
                  >
                    {bundle.is_published ? "เผยแพร่" : "ฉบับร่าง"}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-text">{bundle.name}</h3>
                      <div className="text-xs font-mono text-text-muted">/{bundle.slug}</div>
                    </div>
                    <span className="text-lg font-extrabold text-accent">
                      {formatPrice(bundle.price, bundle.price_mode)}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-2 line-clamp-2">{bundle.description}</p>
                  <div className="mt-3 text-xs text-text-muted">
                    สินค้าในชุด: <strong className="text-text">{bundle.products?.length || 0} รายการ</strong>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(bundle)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface-2 border border-border text-xs font-medium text-text hover:border-accent/40 hover:text-accent"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(bundle)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ลบ</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Editor */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-bg/85 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] rounded-card-lg bg-surface border border-accent/30 shadow-glow-lg flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-bold text-text">
                {editing ? `แก้ไขชุดสินค้า: ${editing.name}` : "สร้างคอลเลกชันใหม่"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg bg-surface-2 text-text-muted hover:text-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-text-muted mb-1">ชื่อคอลเลกชัน *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editing) setSlug(slugify(e.target.value));
                    }}
                    className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-text-muted mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-text-muted mb-1">คำอธิบาย</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl bg-surface-2 border border-border p-3 text-sm text-text focus:outline-none focus:border-accent"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-2/50 border border-border flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-text">รูปแบบราคาชุดสินค้า</label>
                  <div className="inline-flex items-center p-0.5 rounded-xl bg-surface border border-border">
                    <button
                      type="button"
                      onClick={() => setPriceMode("buy")}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors",
                        priceMode === "buy" ? "bg-accent text-white" : "text-text-muted hover:text-text"
                      )}
                    >
                      ระบุราคา / Buy
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceMode("contact")}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors",
                        priceMode === "contact" ? "bg-amber-500 text-white" : "text-text-muted hover:text-text"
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
                        "px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors",
                        priceMode === "free" ? "bg-emerald-500 text-white" : "text-text-muted hover:text-text"
                      )}
                    >
                      ฟรี
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-text-muted mb-1">
                      {priceMode === "contact"
                        ? "โหมดติดต่อสอบถามราคา"
                        : "ราคาชุด (บาท — เว้นว่างเพื่อโชว์ Buy)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      disabled={priceMode !== "buy"}
                      value={priceMode === "contact" ? "" : priceMode === "free" ? "0" : price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder={priceMode === "contact" ? "ติดต่อสอบถามราคา" : "690"}
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent disabled:opacity-50"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2.5 h-10 px-3 rounded-xl bg-surface border border-border cursor-pointer w-full">
                      <input
                        type="checkbox"
                        checked={isPublished}
                        onChange={(e) => setIsPublished(e.target.checked)}
                        className="accent-accent w-4 h-4"
                      />
                      <span className="text-xs font-medium text-text">เผยแพร่บนหน้า /collections</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Cover Upload */}
              <div>
                <label className="block text-xs text-text-muted mb-1.5">ภาพปกคอลเลกชัน (แปลง WebP + ฝังลายน้ำอัตโนมัติ)</label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <input
                    type="text"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://... หรือ /images/..."
                    className="flex-1 w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-xs font-mono text-text focus:outline-none focus:border-accent"
                  />
                  <label className="shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/40 text-accent text-xs font-semibold cursor-pointer">
                    {uploadingCover ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploadingCover ? "กำลังแปลง..." : "อัปโหลดภาพปก"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadCover(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Product Picker */}
              <div>
                <label className="block text-xs text-text-muted mb-2">
                  เลือกสินค้าที่อยู่ในชุด ({selectedProductIds.length} รายการ)
                </label>
                <div className="max-h-52 overflow-y-auto rounded-xl bg-surface-2/60 border border-border p-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allProducts.map((p) => {
                    const checked = selectedProductIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProduct(p.id)}
                        className={cn(
                          "flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors",
                          checked
                            ? "bg-accent/15 border-accent/50 text-text"
                            : "bg-surface/60 border-border text-text-muted hover:text-text"
                        )}
                      >
                        <span
                          className={cn(
                            "w-4 h-4 rounded flex items-center justify-center border shrink-0",
                            checked ? "bg-accent border-accent text-white" : "border-border"
                          )}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="text-xs font-medium truncate flex-1">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-end gap-2.5">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  ยกเลิก
                </Button>
                <Button type="submit" disabled={isPending || uploadingCover}>
                  {isPending ? "กำลังบันทึก..." : "บันทึกคอลเลกชัน"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
