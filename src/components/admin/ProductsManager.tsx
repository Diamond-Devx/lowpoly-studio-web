"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  ExternalLink,
  Box,
} from "lucide-react";
import { Category, Product } from "@/types/product";
import { deleteProductAction, toggleProductFlagAction } from "@/app/admin/actions";
import { deleteStorageObjectByUrl } from "@/lib/admin/storage";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";
import { cn, formatPrice } from "@/lib/utils";

interface ProductsManagerProps {
  initialProducts: Product[];
  categories: Category[];
}

export function ProductsManager({ initialProducts, categories }: ProductsManagerProps) {
  const { showToast } = useAdminToast();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isPending, startTransition] = useTransition();

  // Handle ?new=1 or ?edit=<id> deep links from Dashboard
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      setEditingProduct(null);
      setEditorOpen(true);
    } else {
      const editId = params.get("edit");
      if (editId) {
        const found = initialProducts.find((p) => p.id === editId);
        if (found) {
          setEditingProduct(found);
          setEditorOpen(true);
        }
      }
    }
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === "published" && !p.is_published) return false;
      if (statusFilter === "draft" && p.is_published) return false;
      if (q) {
        const hay = `${p.name} ${p.slug} ${p.category?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, statusFilter]);

  const handleToggle = (product: Product, field: "is_published" | "is_featured") => {
    const nextValue = !product[field];
    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, [field]: nextValue } : p))
    );

    startTransition(async () => {
      const res = await toggleProductFlagAction(product.id, product.slug, field, nextValue);
      if (!res.ok) {
        // Revert on error
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, [field]: !nextValue } : p))
        );
        showToast(res.message || "อัปเดตสถานะไม่สำเร็จ", "error");
        return;
      }
      showToast(
        field === "is_published"
          ? nextValue
            ? `เผยแพร่ "${product.name}" แล้ว`
            : `ซ่อน "${product.name}" เป็นฉบับร่างแล้ว`
          : nextValue
            ? `ตั้ง "${product.name}" เป็นสินค้าแนะนำแล้ว`
            : `นำ "${product.name}" ออกจากสินค้าแนะนำแล้ว`
      );
    });
  };

  const handleDelete = (product: Product) => {
    if (!window.confirm(`ยืนยันลบสินค้า "${product.name}" ถาวร?`)) return;

    startTransition(async () => {
      const res = await deleteProductAction(product.id, product.slug);
      if (!res.ok) {
        showToast(res.message || "ลบสินค้าไม่สำเร็จ", "error");
        return;
      }

      // Clean up owned Supabase Storage files in background
      await Promise.allSettled([
        deleteStorageObjectByUrl(product.model_url),
        deleteStorageObjectByUrl(product.thumbnail_url),
        deleteStorageObjectByUrl(product.group_image_url),
        ...(product.images || []).map((img) => deleteStorageObjectByUrl(img.url)),
      ]);

      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast("ลบสินค้าและไฟล์ที่เกี่ยวข้องเรียบร้อยแล้ว");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">จัดการสินค้า 3D</h1>
          <p className="text-sm text-text-muted mt-1">
            เพิ่ม/แก้ไขสินค้า อัปโหลดไฟล์ .glb และรูป 01/G01 เปิด-ปิดการเผยแพร่ได้ทันที
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingProduct(null);
            setEditorOpen(true);
          }}
          className="self-start sm:self-auto shadow-glow"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มสินค้าใหม่</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อสินค้า, slug, หมวดหมู่..."
            className="w-full h-10 rounded-xl bg-surface-2 border border-border pl-10 pr-3 text-sm text-text focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-2 border border-border">
          {(
            [
              { id: "all", label: `ทั้งหมด (${products.length})` },
              { id: "published", label: "เผยแพร่" },
              { id: "draft", label: "ฉบับร่าง" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                statusFilter === tab.id
                  ? "bg-accent text-white shadow-glow"
                  : "text-text-muted hover:text-text"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="glass-card rounded-card-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-14 text-center text-sm text-text-muted flex flex-col items-center gap-3">
            <Box className="w-8 h-8 text-accent" />
            <span>ไม่พบสินค้าตามเงื่อนไขที่เลือก</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-2/50 text-[11px] uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">สินค้า</th>
                  <th className="py-3.5 px-4">หมวดหมู่</th>
                  <th className="py-3.5 px-4">ราคา</th>
                  <th className="py-3.5 px-4 text-center">แนะนำ</th>
                  <th className="py-3.5 px-4 text-center">เผยแพร่</th>
                  <th className="py-3.5 px-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-surface-2/35 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="relative w-12 h-12 rounded-xl bg-surface-2 border border-border overflow-hidden shrink-0">
                          <Image
                            src={product.thumbnail_url}
                            alt={product.name}
                            fill
                            className="object-contain p-1"
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-text truncate max-w-[240px]">
                            {product.name}
                          </div>
                          <div className="text-xs font-mono text-text-muted truncate max-w-[240px]">
                            /{product.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-text-muted whitespace-nowrap">
                      {product.category?.name || "-"}
                    </td>

                    <td className="py-3.5 px-4 font-mono font-semibold text-accent whitespace-nowrap">
                      {formatPrice(product.price, product.price_mode)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(product, "is_featured")}
                        aria-label="สลับสินค้าแนะนำ"
                        className={cn(
                          "p-2 rounded-lg border transition-colors",
                          product.is_featured
                            ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                            : "bg-surface-2 border-border text-text-muted hover:text-text"
                        )}
                      >
                        <Star className={cn("w-4 h-4", product.is_featured && "fill-amber-300")} />
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggle(product, "is_published")}
                        aria-label="สลับการเผยแพร่"
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                          product.is_published
                            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                            : "bg-surface-2 border-border text-text-muted"
                        )}
                      >
                        {product.is_published ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>เผยแพร่</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>ฉบับร่าง</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {product.is_published && (
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            aria-label="เปิดดูหน้าสินค้า"
                            className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent hover:border-accent/40"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setEditorOpen(true);
                          }}
                          aria-label="แก้ไขสินค้า"
                          className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent hover:border-accent/40"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(product)}
                          aria-label="ลบสินค้า"
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editorOpen && (
        <ProductEditorModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            setEditorOpen(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
