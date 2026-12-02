"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X, FolderTree } from "lucide-react";
import { Category } from "@/types/product";
import {
  deleteCategoryAction,
  reorderCategoriesAction,
  saveCategoryAction,
} from "@/app/admin/actions";
import { slugify } from "@/lib/admin/validation";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";

export function CategoriesManager({ initialCategories }: { initialCategories: Category[] }) {
  const { showToast } = useAdminToast();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slug.trim() || slugify(name);
    if (!name.trim() || !cleanSlug) {
      showToast("กรุณากรอกชื่อหมวดหมู่และ slug (ภาษาอังกฤษ a-z, 0-9)", "error");
      return;
    }

    startTransition(async () => {
      const res = await saveCategoryAction({
        name: name.trim(),
        slug: cleanSlug,
        sort_order: categories.length + 1,
      });
      if (!res.ok) {
        showToast(res.message || "เพิ่มหมวดหมู่ไม่สำเร็จ", "error");
        return;
      }
      showToast(res.message || "เพิ่มหมวดหมู่แล้ว");
      setName("");
      setSlug("");
      window.location.reload();
    });
  };

  const handleSaveEdit = (cat: Category) => {
    startTransition(async () => {
      const res = await saveCategoryAction({
        id: cat.id,
        name: editName.trim(),
        slug: editSlug.trim(),
        sort_order: cat.sort_order,
      });
      if (!res.ok) {
        showToast(res.message || "อัปเดตหมวดหมู่ไม่สำเร็จ", "error");
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, name: editName.trim(), slug: editSlug.trim() } : c))
      );
      setEditingId(null);
      showToast("อัปเดตหมวดหมู่แล้ว");
    });
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((c, idx) => ({ ...c, sort_order: idx + 1 }));
    setCategories(reindexed);

    startTransition(async () => {
      const res = await reorderCategoriesAction(reindexed.map((c) => c.id));
      if (!res.ok) showToast(res.message || "เรียงลำดับไม่สำเร็จ", "error");
      else showToast("บันทึกลำดับหมวดหมู่แล้ว");
    });
  };

  const handleDelete = (cat: Category) => {
    if (!window.confirm(`ยืนยันลบหมวดหมู่ "${cat.name}" ? (สินค้าในหมวดนี้จะไม่ถูกลบ)`)) return;
    startTransition(async () => {
      const res = await deleteCategoryAction(cat.id);
      if (!res.ok) {
        showToast(res.message || "ลบหมวดหมู่ไม่สำเร็จ", "error");
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      showToast("ลบหมวดหมู่เรียบร้อยแล้ว");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">จัดการหมวดหมู่สินค้า</h1>
        <p className="text-sm text-text-muted mt-1">
          เพิ่ม เปลี่ยนชื่อ เรียงลำดับการแสดงผล หรือลบหมวดหมู่บนหน้าคลังสินค้า
        </p>
      </div>

      {/* Add Category Form */}
      <form
        onSubmit={handleAdd}
        className="glass-card rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-5">
          <label className="block text-xs text-text-muted mb-1.5">ชื่อหมวดหมู่ (ไทย/อังกฤษ)</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(slugify(e.target.value));
            }}
            placeholder="เช่น ปีก & เอฟเฟกต์"
            className="w-full h-11 rounded-xl bg-surface-2 border border-border px-3.5 text-sm text-text focus:outline-none focus:border-accent"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs text-text-muted mb-1.5">Slug (ภาษาอังกฤษเท่านั้น)</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="wings-effects"
            className="w-full h-11 rounded-xl bg-surface-2 border border-border px-3.5 text-sm font-mono text-text focus:outline-none focus:border-accent"
          />
        </div>
        <div className="md:col-span-3">
          <Button type="submit" disabled={isPending} className="w-full justify-center">
            <Plus className="w-4 h-4" />
            <span>เพิ่มหมวดหมู่</span>
          </Button>
        </div>
      </form>

      {/* Categories List */}
      <div className="glass-card rounded-card-lg overflow-hidden divide-y divide-border">
        {categories.length === 0 ? (
          <div className="p-12 text-center text-sm text-text-muted flex flex-col items-center gap-2">
            <FolderTree className="w-7 h-7 text-accent" />
            <span>ยังไม่มีหมวดหมู่สินค้า</span>
          </div>
        ) : (
          categories.map((cat, index) => {
            const isEditing = editingId === cat.id;
            return (
              <div key={cat.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-10 rounded-xl bg-surface-2 border border-accent px-3 text-sm text-text focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editSlug}
                      onChange={(e) => setEditSlug(slugify(e.target.value))}
                      className="h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-surface-2 border border-border flex items-center justify-center text-xs font-mono text-text-muted shrink-0">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-text truncate">{cat.name}</div>
                      <div className="text-xs font-mono text-text-muted">/{cat.slug}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSaveEdit(cat)}
                        className="p-2 rounded-lg bg-accent text-white hover:bg-accent-hover"
                        aria-label="บันทึก"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text"
                        aria-label="ยกเลิก"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={index === 0 || isPending}
                        onClick={() => handleMove(index, -1)}
                        className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent disabled:opacity-30"
                        aria-label="เลื่อนขึ้น"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === categories.length - 1 || isPending}
                        onClick={() => handleMove(index, 1)}
                        className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent disabled:opacity-30"
                        aria-label="เลื่อนลง"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditName(cat.name);
                          setEditSlug(cat.slug);
                        }}
                        className="p-2 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-accent"
                        aria-label="แก้ไข"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(cat)}
                        className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20"
                        aria-label="ลบ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
