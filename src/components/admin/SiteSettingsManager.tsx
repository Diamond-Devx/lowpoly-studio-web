"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Save, ExternalLink, Sparkles, BarChart3, Share2, FileText } from "lucide-react";
import { SiteSettings } from "@/types/product";
import { saveSiteSettingsAction } from "@/app/admin/actions";
import { useAdminToast } from "@/components/admin/AdminToast";
import { Button } from "@/components/ui/Button";

export function SiteSettingsManager({ initialSettings }: { initialSettings: SiteSettings }) {
  const { showToast } = useAdminToast();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [isPending, startTransition] = useTransition();

  const updateHero = (field: keyof SiteSettings["hero"], value: string) => {
    setSettings((prev) => ({
      ...prev,
      hero: { ...prev.hero, [field]: value },
    }));
  };

  const updateStat = (index: number, field: "label" | "value" | "prefix" | "suffix", raw: string) => {
    setSettings((prev) => {
      const nextStats = prev.stats.map((s, idx) => {
        if (idx !== index) return s;
        if (field === "value") return { ...s, value: Number(raw) || 0 };
        return { ...s, [field]: raw };
      });
      return { ...prev, stats: nextStats };
    });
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
        <h2 className="text-base font-bold text-text flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-accent" />
          <span>ตัวเลขสถิติ (Stat Counters)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.stats.map((stat, idx) => {
            const isAutoModelCount = stat.id === "stat-1";
            return (
            <div key={stat.id} className="p-4 rounded-2xl bg-surface-2/60 border border-border flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-[11px] text-text-muted">หัวข้อสถิติ #{idx + 1}</label>
                  {isAutoModelCount && (
                    <span className="text-[10px] font-medium text-accent">
                      ดึงจำนวนจริงจาก Database อัตโนมัติ
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={stat.label}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                  className="w-full h-9 rounded-lg bg-surface border border-border px-3 text-sm text-text focus:outline-none focus:border-accent"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">นำหน้า</label>
                  <input
                    type="text"
                    value={stat.prefix || ""}
                    disabled={isAutoModelCount}
                    onChange={(e) => updateStat(idx, "prefix", e.target.value)}
                    placeholder="< "
                    className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">ตัวเลข</label>
                  <input
                    type="number"
                    required
                    value={stat.value}
                    disabled={isAutoModelCount}
                    onChange={(e) => updateStat(idx, "value", e.target.value)}
                    className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">ต่อท้าย</label>
                  <input
                    type="text"
                    value={stat.suffix || ""}
                    disabled={isAutoModelCount}
                    onChange={(e) => updateStat(idx, "suffix", e.target.value)}
                    placeholder="+ / %"
                    className="w-full h-9 rounded-lg bg-surface border border-border px-2.5 text-xs font-mono text-text focus:outline-none focus:border-accent disabled:opacity-50"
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
