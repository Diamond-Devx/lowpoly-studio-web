"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Calculator,
  Save,
  BarChart3,
  Check,
  AlertCircle,
} from "lucide-react";
import { PolycountSummary, StatAutoMode, StatItem } from "@/types/product";
import { saveHomeStatsAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface HomeStatsQuickEditorModalProps {
  initialStats: StatItem[];
  totalModelCount: number;
  polycountSummary: PolycountSummary;
  trustedServerCount: number;
  onClose: () => void;
  onSaved?: (nextStats: StatItem[]) => void;
}

export function HomeStatsQuickEditorModal({
  initialStats,
  totalModelCount,
  polycountSummary,
  trustedServerCount,
  onClose,
  onSaved,
}: HomeStatsQuickEditorModalProps) {
  const router = useRouter();
  const [stats, setStats] = useState<StatItem[]>(() =>
    initialStats.map((s) => ({
      ...s,
      visible: s.visible !== false,
      autoMode: s.autoMode ?? (s.id === "stat-1" ? "model_count" : "manual"),
    }))
  );
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const updateStat = (index: number, patch: Partial<StatItem>) => {
    setStats((prev) => prev.map((s, idx) => (idx === index ? { ...s, ...patch } : s)));
  };

  const applyAutoValue = (index: number, mode: StatAutoMode) => {
    if (mode === "model_count") {
      updateStat(index, { autoMode: mode, value: totalModelCount, prefix: "", suffix: "" });
    } else if (mode === "avg_polycount") {
      updateStat(index, {
        autoMode: mode,
        value: polycountSummary.average,
        prefix: "",
        suffix: " tris",
      });
    } else if (mode === "max_polycount") {
      updateStat(index, {
        autoMode: mode,
        value: polycountSummary.max,
        prefix: "< ",
        suffix: " tris",
      });
    } else if (mode === "trusted_servers") {
      updateStat(index, {
        autoMode: mode,
        value: trustedServerCount,
        prefix: "",
        suffix: "+",
      });
    } else {
      updateStat(index, { autoMode: "manual" });
    }
  };

  const handleCalculatePolycount = (index: number, kind: "avg" | "max") => {
    if (polycountSummary.countedProducts === 0) {
      setFeedback({
        type: "error",
        text: "ยังไม่มีสินค้าที่กรอกค่า Polycount ในร้าน กรุณาใส่ค่า Polycount ในสินค้าก่อน",
      });
      return;
    }
    if (kind === "avg") {
      updateStat(index, {
        value: polycountSummary.average,
        prefix: "",
        suffix: " tris",
        autoMode: "avg_polycount",
      });
      setFeedback({
        type: "ok",
        text: `คำนวณ Polycount เฉลี่ยแล้ว: ${polycountSummary.average.toLocaleString()} tris (จาก ${polycountSummary.countedProducts} สินค้า)`,
      });
    } else {
      updateStat(index, {
        value: polycountSummary.max,
        prefix: "< ",
        suffix: " tris",
        autoMode: "max_polycount",
      });
      setFeedback({
        type: "ok",
        text: `คำนวณ Polycount สูงสุดแล้ว: < ${polycountSummary.max.toLocaleString()} tris (จาก ${polycountSummary.countedProducts} สินค้า)`,
      });
    }
  };

  const handleAddStat = () => {
    if (stats.length >= 8) return;
    setStats((prev) => [
      ...prev,
      {
        id: `stat-custom-${Date.now().toString(36)}`,
        label: "สถิติใหม่",
        value: 0,
        prefix: "",
        suffix: "",
        visible: true,
        autoMode: "manual",
      },
    ]);
  };

  const handleRemoveStat = (index: number) => {
    if (stats.length <= 1) return;
    setStats((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveHomeStatsAction(stats);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.message || "บันทึกสถิติไม่สำเร็จ" });
        return;
      }
      setFeedback({ type: "ok", text: res.message || "บันทึกสถิติหน้าแรกแล้ว" });
      onSaved?.(stats);
      router.refresh();
      setTimeout(() => onClose(), 550);
    });
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-bg/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="แก้ไขตัวเลขสถิติและคำนวณ Polycount หน้าแรก"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] rounded-card-lg bg-surface border border-accent/35 shadow-glow-lg flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-border bg-surface-2/60 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-lg font-extrabold text-text flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-accent" />
              <span>แก้ไขสถิติหน้าแรก &amp; คำนวณ Polycount</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              ข้อมูลร้านปัจจุบัน: โมเดล {totalModelCount} ชิ้น · Polycount เฉลี่ย{" "}
              <strong className="text-accent font-mono">
                {polycountSummary.average.toLocaleString()} tris
              </strong>{" "}
              (สูงสุด {polycountSummary.max.toLocaleString()} tris จาก {polycountSummary.countedProducts} สินค้า) ·
              เซิร์ฟเวอร์ที่ไว้วางใจ {trustedServerCount} แห่ง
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

        <form onSubmit={handleSave} className="overflow-y-auto p-5 sm:p-6 flex flex-col gap-4">
          {feedback && (
            <div
              className={cn(
                "px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border",
                feedback.type === "ok"
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/35 text-rose-300"
              )}
            >
              {feedback.type === "ok" ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.map((stat, idx) => {
              const isVisible = stat.visible !== false;
              const isPolyStat =
                stat.id === "stat-3" ||
                /poly|tris/i.test(stat.label) ||
                stat.autoMode === "avg_polycount" ||
                stat.autoMode === "max_polycount";
              const isLockedAuto = stat.autoMode && stat.autoMode !== "manual";

              return (
                <div
                  key={stat.id}
                  className={cn(
                    "p-4 rounded-2xl border flex flex-col gap-3 transition-opacity",
                    isVisible
                      ? "bg-surface-2/65 border-border"
                      : "bg-surface-2/30 border-border/50 opacity-65"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-accent">สถิติ #{idx + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateStat(idx, { visible: !isVisible })}
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors",
                          isVisible
                            ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                            : "bg-surface border-border text-text-muted"
                        )}
                      >
                        {isVisible ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>แสดงอยู่</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>ซ่อนไว้</span>
                          </>
                        )}
                      </button>

                      {stats.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStat(idx)}
                          aria-label="ลบสถิตินี้"
                          className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">ชื่อหัวข้อสถิติ</label>
                    <input
                      type="text"
                      required
                      value={stat.label}
                      onChange={(e) => updateStat(idx, { label: e.target.value })}
                      className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">โหมดการคำนวณตัวเลข</label>
                    <select
                      value={stat.autoMode || "manual"}
                      onChange={(e) => applyAutoValue(idx, e.target.value as StatAutoMode)}
                      className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs text-text focus:outline-none focus:border-accent"
                    >
                      <option value="manual" className="bg-surface">กำหนดตัวเลขเอง (Manual)</option>
                      <option value="model_count" className="bg-surface">
                        นับจำนวนโมเดลในร้านอัตโนมัติ ({totalModelCount})
                      </option>
                      <option value="avg_polycount" className="bg-surface">
                        คำนวณ Polycount เฉลี่ยจากสินค้าในร้าน ({polycountSummary.average.toLocaleString()} tris)
                      </option>
                      <option value="max_polycount" className="bg-surface">
                        คำนวณ Polycount สูงสุดในร้าน ({polycountSummary.max.toLocaleString()} tris)
                      </option>
                      <option value="trusted_servers" className="bg-surface">
                        นับเซิร์ฟเวอร์ที่ไว้วางใจอัตโนมัติ ({trustedServerCount})
                      </option>
                    </select>
                  </div>

                  {isPolyStat && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCalculatePolycount(idx, "avg")}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold transition-colors"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>คำนวณค่าเฉลี่ย ({polycountSummary.average.toLocaleString()})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCalculatePolycount(idx, "max")}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface hover:bg-surface-2 border border-border hover:border-accent/40 text-text text-[11px] font-medium transition-colors"
                      >
                        <Calculator className="w-3.5 h-3.5 text-accent" />
                        <span>ค่าสูงสุด (&lt; {polycountSummary.max.toLocaleString()})</span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-text-muted mb-1">นำหน้า</label>
                      <input
                        type="text"
                        value={stat.prefix || ""}
                        onChange={(e) => updateStat(idx, { prefix: e.target.value })}
                        placeholder="< "
                        className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-text-muted mb-1">ตัวเลข</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={stat.value}
                        disabled={Boolean(isLockedAuto)}
                        onChange={(e) => updateStat(idx, { value: Number(e.target.value) || 0 })}
                        className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-text-muted mb-1">ต่อท้าย</label>
                      <input
                        type="text"
                        value={stat.suffix || ""}
                        onChange={(e) => updateStat(idx, { suffix: e.target.value })}
                        placeholder="+ / % / tris"
                        className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
            <button
              type="button"
              disabled={stats.length >= 8}
              onClick={handleAddStat}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text disabled:opacity-40 transition-colors"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>เพิ่มรายการสถิติ ({stats.length}/8)</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-full bg-surface-2 border border-border text-xs font-medium text-text-muted hover:text-text"
              >
                ยกเลิก
              </button>
              <Button type="submit" disabled={isPending}>
                <Save className="w-4 h-4" />
                <span>{isPending ? "กำลังบันทึก..." : "บันทึกสถิติหน้าแรก"}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
