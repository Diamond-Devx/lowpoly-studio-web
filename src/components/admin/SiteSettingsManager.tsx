"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Save,
  ExternalLink,
  Sparkles,
  BarChart3,
  Share2,
  FileText,
  Calculator,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { PolycountSummary, SiteSettings, StatAutoMode, StatItem } from "@/types/product";
import { saveSiteSettingsAction } from "@/app/admin/actions";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface SiteSettingsManagerProps {
  initialSettings: SiteSettings;
  totalModelCount?: number;
  polycountSummary?: PolycountSummary;
  trustedServerCount?: number;
}

export function SiteSettingsManager({
  initialSettings,
  totalModelCount = 0,
  polycountSummary = { average: 0, max: 0, min: 0, countedProducts: 0 },
  trustedServerCount = 0,
}: SiteSettingsManagerProps) {
  const { showToast } = useAdminToast();
  const [settings, setSettings] = useState<SiteSettings>(() => ({
    ...initialSettings,
    stats: initialSettings.stats.map((s) => ({
      ...s,
      visible: s.visible !== false,
      autoMode: s.autoMode ?? (s.id === "stat-1" ? "model_count" : "manual"),
    })),
  }));
  const [isPending, startTransition] = useTransition();

  const updateHero = (field: keyof SiteSettings["hero"], value: string) => {
    setSettings((prev) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value },
    }));
  };

  const patchStat = (index: number, patch: Partial<StatItem>) => {
    setSettings((prev) => ({
      ...prev,
      stats: prev.stats.map((s, idx) => (idx === index ? { ...s, ...patch } : s)),
    }));
  };

  const updateStat = (index: number, field: "label" | "value" | "prefix" | "suffix", raw: string) => {
    if (field === "value") {
      patchStat(index, { value: Number(raw) || 0 });
    } else {
      patchStat(index, { [field]: raw });
    }
  };

  const applyAutoMode = (index: number, mode: StatAutoMode) => {
    if (mode === "model_count") {
      patchStat(index, { autoMode: mode, value: totalModelCount, prefix: "", suffix: "" });
    } else if (mode === "avg_polycount") {
      patchStat(index, { autoMode: mode, value: polycountSummary.average, prefix: "", suffix: " tris" });
    } else if (mode === "max_polycount") {
      patchStat(index, { autoMode: mode, value: polycountSummary.max, prefix: "< ", suffix: " tris" });
    } else if (mode === "trusted_servers") {
      patchStat(index, { autoMode: mode, value: trustedServerCount, prefix: "", suffix: "+" });
    } else {
      patchStat(index, { autoMode: "manual" });
    }
  };

  const addStat = () => {
    if (settings.stats.length >= 8) return;
    setSettings((prev) => ({
      ...prev,
      stats: [
        ...prev.stats,
        {
          id: `stat-custom-${Date.now().toString(36)}`,
          label: "สถิติใหม่",
          value: 0,
          prefix: "",
          suffix: "",
          visible: true,
          autoMode: "manual",
        },
      ],
    }));
  };

  const removeStat = (index: number) => {
    if (settings.stats.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      stats: prev.stats.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSiteSettingsAction({
        ...settings,
        social: {
          discord: settings.social.discord,
          youtube: settings.social.youtube?.trim() || "",
        },
      });
      if (!res.ok) {
        showToast(res.message || "บันทึกการตั้งค่าไม่สำเร็จ", "error");
        return;
      }
      showToast(res.message || "บันทึกเนื้อหาหน้าแรกเรียบร้อยแล้ว");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">แก้ไขเนื้อหาหน้าแรก</h1>
          <p className="text-sm text-text-muted mt-1">
            ปรับข้อความ Hero, ตัวเลขสถิติ, ลิงก์ Discord และข้อความ Footer — อัปเดตบนเว็บจริงทันทีหลังบันทึก
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-surface-2 border border-border text-xs font-medium text-text hover:text-accent hover:border-accent/40 transition-colors"
          >
            <span>ดูหน้าเว็บจริง</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Button type="submit" disabled={isPending}>
            <Save className="w-4 h-4" />
            <span>{isPending ? "กำลังบันทึก..." : "บันทึกทั้งหมด"}</span>
          </Button>
        </div>
      </div>

      {/* Hero Section Editor */}
      <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
        <h2 className="text-base font-bold text-text flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>ส่วนหัวหน้าแรก (Hero Section)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-text-muted mb-1">ข้อความ Badge ด้านบน</label>
            <input
              type="text"
              value={settings.hero.badgeText || ""}
              onChange={(e) => updateHero("badgeText", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">คำนำหน้าหัวข้อ</label>
            <input
              type="text"
              required
              value={settings.hero.titlePrefix}
              onChange={(e) => updateHero("titlePrefix", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">คำแบรนด์ (สีฟ้าเรืองแสง)</label>
            <input
              type="text"
              required
              value={settings.hero.brandWord}
              onChange={(e) => updateHero("brandWord", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-accent font-bold focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">คำต่อท้ายหัวข้อ</label>
            <input
              type="text"
              required
              value={settings.hero.titleSuffix}
              onChange={(e) => updateHero("titleSuffix", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-text-muted mb-1">คำอธิบายใต้หัวข้อ (Subtitle)</label>
          <textarea
            rows={2}
            required
            value={settings.hero.subtitle}
            onChange={(e) => updateHero("subtitle", e.target.value)}
            className="w-full rounded-xl bg-surface-2 border border-border p-3 text-sm text-text focus:outline-none focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-text-muted mb-1">ข้อความปุ่มหลัก</label>
            <input
              type="text"
              required
              value={settings.hero.ctaButtonText}
              onChange={(e) => updateHero("ctaButtonText", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">ข้อความปุ่ม Discord</label>
            <input
              type="text"
              required
              value={settings.hero.discordButtonText}
              onChange={(e) => updateHero("discordButtonText", e.target.value)}
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      </section>

      {/* Stat Counters Editor */}
      <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-text flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-accent" />
              <span>ตัวเลขสถิติ (Stat Counters)</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Polycount เฉลี่ยในร้าน: <strong className="text-accent font-mono">{polycountSummary.average.toLocaleString()} tris</strong>{" "}
              (สูงสุด {polycountSummary.max.toLocaleString()} tris จาก {polycountSummary.countedProducts} สินค้า)
            </p>
          </div>
          <button
            type="button"
            disabled={settings.stats.length >= 8}
            onClick={addStat}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-xs font-semibold disabled:opacity-40 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มสถิติ ({settings.stats.length}/8)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.stats.map((stat, idx) => {
            const isVisible = stat.visible !== false;
            const isAutoLocked = Boolean(stat.autoMode && stat.autoMode !== "manual");
            const isPolyStat =
              stat.id === "stat-3" ||
              /poly|tris/i.test(stat.label) ||
              stat.autoMode === "avg_polycount" ||
              stat.autoMode === "max_polycount";

            return (
              <div
                key={stat.id}
                className={cn(
                  "p-4 rounded-2xl border flex flex-col gap-3 transition-opacity",
                  isVisible ? "bg-surface-2/60 border-border" : "bg-surface-2/25 border-border/50 opacity-65"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-[11px] font-bold text-accent">หัวข้อสถิติ #{idx + 1}</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => patchStat(idx, { visible: !isVisible })}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold border",
                        isVisible
                          ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                          : "bg-surface border-border text-text-muted"
                      )}
                    >
                      {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{isVisible ? "แสดง" : "ซ่อน"}</span>
                    </button>
                    {settings.stats.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStat(idx)}
                        aria-label="ลบสถิติ"
                        className="p-1 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={stat.label}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                  className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                />

                <div>
                  <label className="block text-[11px] text-text-muted mb-1">แหล่งตัวเลข</label>
                  <select
                    value={stat.autoMode || "manual"}
                    onChange={(e) => applyAutoMode(idx, e.target.value as StatAutoMode)}
                    className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs text-text focus:outline-none focus:border-accent"
                  >
                    <option value="manual" className="bg-surface">กำหนดเอง (Manual)</option>
                    <option value="model_count" className="bg-surface">
                      นับโมเดลจากร้านอัตโนมัติ ({totalModelCount})
                    </option>
                    <option value="avg_polycount" className="bg-surface">
                      คำนวณ Polycount เฉลี่ย ({polycountSummary.average.toLocaleString()} tris)
                    </option>
                    <option value="max_polycount" className="bg-surface">
                      คำนวณ Polycount สูงสุด ({polycountSummary.max.toLocaleString()} tris)
                    </option>
                    <option value="trusted_servers" className="bg-surface">
                      นับเซิร์ฟเวอร์ที่ไว้วางใจ ({trustedServerCount})
                    </option>
                  </select>
                </div>

                {isPolyStat && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        applyAutoMode(idx, "avg_polycount");
                        showToast(`คำนวณ Polycount เฉลี่ย: ${polycountSummary.average.toLocaleString()} tris`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold"
                    >
                      <Calculator className="w-3 h-3" />
                      <span>คำนวณค่าเฉลี่ยจากร้าน</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        applyAutoMode(idx, "max_polycount");
                        showToast(`คำนวณ Polycount สูงสุด: < ${polycountSummary.max.toLocaleString()} tris`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-2 border border-border text-text text-[11px]"
                    >
                      <Calculator className="w-3 h-3 text-accent" />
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
                      onChange={(e) => updateStat(idx, "prefix", e.target.value)}
                      placeholder="< "
                      className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">ตัวเลข</label>
                    <input
                      type="number"
                      required
                      value={stat.value}
                      disabled={isAutoLocked}
                      onChange={(e) => updateStat(idx, "value", e.target.value)}
                      className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">ต่อท้าย</label>
                    <input
                      type="text"
                      value={stat.suffix || ""}
                      onChange={(e) => updateStat(idx, "suffix", e.target.value)}
                      placeholder="+ / % / tris"
                      className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Social & Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            <Share2 className="w-4 h-4 text-accent" />
            <span>ลิงก์โซเชียล</span>
          </h2>
          <div>
            <label className="block text-xs text-text-muted mb-1">Discord Invite URL *</label>
            <input
              type="url"
              required
              value={settings.social.discord}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  social: { ...prev.social, discord: e.target.value },
                }))
              }
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">YouTube Channel URL</label>
            <input
              type="url"
              value={settings.social.youtube || ""}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  social: { ...prev.social, youtube: e.target.value },
                }))
              }
              placeholder="https://www.youtube.com/@lowpolystudio_fivem"
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm font-mono text-text focus:outline-none focus:border-accent"
            />
          </div>
        </section>

        <section className="glass-card rounded-card-lg p-6 flex flex-col gap-4">
          <h2 className="text-base font-bold text-text flex items-center gap-2">
            <FileText className="w-4 h-4 text-accent" />
            <span>ข้อความ Footer</span>
          </h2>
          <div>
            <label className="block text-xs text-text-muted mb-1">คำอธิบายท้ายเว็บ</label>
            <textarea
              rows={2}
              required
              value={settings.footer.tagline}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, tagline: e.target.value },
                }))
              }
              className="w-full rounded-xl bg-surface-2 border border-border p-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted mb-1">ข้อความลิขสิทธิ์ (Copyright)</label>
            <input
              type="text"
              required
              value={settings.footer.copyright}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, copyright: e.target.value },
                }))
              }
              className="w-full h-10 rounded-xl bg-surface-2 border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
            />
          </div>
        </section>
      </div>
    </form>
  );
}
