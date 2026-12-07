"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Percent,
  Plus,
  Trash2,
  Save,
  Tag,
  MessageCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { PromoOption } from "@/types/product";
import { savePromotionsAction } from "@/app/admin/actions";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function PromotionsManager({
  initialPromotions,
}: {
  initialPromotions: PromoOption[];
}) {
  const { showToast } = useAdminToast();
  const [promos, setPromos] = useState<PromoOption[]>(initialPromotions);
  const [isPending, startTransition] = useTransition();

  const addPromo = () => {
    setPromos((prev) => [
      ...prev,
      {
        id: `promo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        code: "",
        title: "โปรโมชั่นส่วนลดใหม่",
        description: "",
        discountType: "percent",
        discountValue: 10,
        minAmount: 0,
        isActive: true,
      },
    ]);
  };

  const updatePromo = (id: string, patch: Partial<PromoOption>) => {
    setPromos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePromo = (id: string) => {
    setPromos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const cleaned = promos
        .filter((p) => p.title.trim().length > 0)
        .map((p) => ({
          ...p,
          code: p.code?.trim().toUpperCase() || "",
          title: p.title.trim(),
          description: p.description.trim(),
          discountValue: Math.max(0, Number(p.discountValue) || 0),
          minAmount: Math.max(0, Number(p.minAmount) || 0),
        }));

      const res = await savePromotionsAction(cleaned);
      if (!res.ok) {
        showToast(res.message || "บันทึกโปรโมชั่นไม่สำเร็จ", "error");
        return;
      }
      setPromos(cleaned);
      showToast(res.message || "บันทึกตัวเลือกส่วนลดและโปรโมชั่นแล้ว");
    });
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text flex items-center gap-2.5">
            <Percent className="w-7 h-7 text-accent" />
            <span>จัดการส่วนลด &amp; โปรโมชั่น</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">
            เพิ่มรายละเอียดและปรับแก้ตัวเลือกส่วนลดสำหรับใช้เลือกแนบในใบเสนอราคาหน้าแชทลูกค้า
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/admin/chat"
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-surface-2 border border-border text-xs font-semibold text-text hover:text-accent hover:border-accent/40 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-accent" />
            <span>ไปหน้าแชทลูกค้า</span>
          </Link>
          <Button type="submit" disabled={isPending}>
            <Save className="w-4 h-4" />
            <span>{isPending ? "กำลังบันทึก..." : "บันทึกทั้งหมด"}</span>
          </Button>
        </div>
      </div>

      <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-text flex items-center gap-2">
            <Tag className="w-4 h-4 text-accent" />
            <span>รายการส่วนลดและโปรโมชั่น ({promos.length})</span>
          </div>
          <button
            type="button"
            onClick={addPromo}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มโปรโมชั่นใหม่</span>
          </button>
        </div>

        {promos.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border text-center text-xs text-text-muted">
            ยังไม่มีตัวเลือกส่วนลด กด &ldquo;เพิ่มโปรโมชั่นใหม่&rdquo; เพื่อสร้างตัวเลือกสำหรับใบเสนอราคาได้เลย
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {promos.map((promo, idx) => (
              <div
                key={promo.id}
                className={cn(
                  "p-5 rounded-2xl border flex flex-col gap-4 transition-opacity",
                  promo.isActive
                    ? "bg-surface-2/65 border-border"
                    : "bg-surface-2/25 border-border/50 opacity-65"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-accent">
                      โปรโมชั่น #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePromo(promo.id, { isActive: !promo.isActive })}
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                        promo.isActive
                          ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                          : "bg-surface border-border text-text-muted"
                      )}
                    >
                      {promo.isActive ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>เปิดใช้งาน</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" />
                          <span>ปิดชั่วคราว</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removePromo(promo.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบ</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-text-muted mb-1">
                      ชื่อโปรโมชั่น / ส่วนลด *
                    </label>
                    <input
                      type="text"
                      required
                      value={promo.title}
                      onChange={(e) => updatePromo(promo.id, { title: e.target.value })}
                      placeholder="เช่น ส่วนลดเปิดเซิร์ฟเวอร์ใหม่ 15%"
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">
                      รหัสโปรโมชั่น (ไม่บังคับ)
                    </label>
                    <input
                      type="text"
                      value={promo.code || ""}
                      onChange={(e) =>
                        updatePromo(promo.id, { code: e.target.value.toUpperCase() })
                      }
                      placeholder="WELCOME10"
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm font-mono uppercase text-accent focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">
                      ยอดสั่งซื้อขั้นต่ำ (บาท)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={promo.minAmount ?? 0}
                      onChange={(e) =>
                        updatePromo(promo.id, { minAmount: Number(e.target.value) || 0 })
                      }
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">ประเภทส่วนลด</label>
                    <select
                      value={promo.discountType}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          discountType: e.target.value as "percent" | "fixed",
                        })
                      }
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                    >
                      <option value="percent" className="bg-surface">
                        ลดเป็นเปอร์เซ็นต์ (%)
                      </option>
                      <option value="fixed" className="bg-surface">
                        ลดเป็นจำนวนเงิน (บาท ฿)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">
                      {promo.discountType === "percent"
                        ? "จำนวนส่วนลด (%)"
                        : "จำนวนส่วนลด (บาท)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={promo.discountType === "percent" ? 100 : 10000000}
                      required
                      value={promo.discountValue}
                      onChange={(e) =>
                        updatePromo(promo.id, { discountValue: Number(e.target.value) || 0 })
                      }
                      className="w-full h-10 rounded-xl bg-surface border border-border px-3 text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="sm:col-span-1 flex items-end">
                    <div className="w-full h-10 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs">
                      <span className="text-text-muted">ตัวอย่างส่วนลด:</span>
                      <span className="font-mono font-bold text-emerald-300">
                        {promo.discountType === "percent"
                          ? `-${promo.discountValue}%`
                          : `-฿${promo.discountValue.toLocaleString("th-TH")}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-text-muted mb-1">
                    รายละเอียด / เงื่อนไขโปรโมชั่น (จะแสดงบนใบเสนอราคา)
                  </label>
                  <textarea
                    rows={2}
                    value={promo.description}
                    onChange={(e) => updatePromo(promo.id, { description: e.target.value })}
                    placeholder="อธิบายรายละเอียดหรือเงื่อนไขของส่วนลด เช่น ใช้ได้กับการสั่งซื้อครบ 2,000 บาทขึ้นไป..."
                    className="w-full rounded-xl bg-surface border border-border p-3 text-xs sm:text-sm text-text focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </form>
  );
}
