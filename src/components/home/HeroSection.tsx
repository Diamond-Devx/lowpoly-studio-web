"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, Disc as DiscordIcon, Sparkles, Sliders, Plus, Calculator, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatCounter } from "@/components/ui/StatCounter";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Hero3DViewer } from "./Hero3DViewer";
import { PolycountSummary, Product, SiteSettings, StatItem } from "@/types/product";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useAdminEdit } from "@/context/AdminEditContext";
import { translations } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

const HomeStatsQuickEditorModal = dynamic(
  () =>
    import("./HomeStatsQuickEditorModal").then(
      (mod) => mod.HomeStatsQuickEditorModal
    ),
  { ssr: false }
);

interface HeroSectionProps {
  settings: SiteSettings;
  featuredProduct: Product | null;
  showcaseProducts?: Product[];
  totalModelCount?: number;
  polycountSummary?: PolycountSummary;
  trustedServerCount?: number;
}

export function HeroSection({
  settings,
  featuredProduct,
  showcaseProducts,
  totalModelCount = 0,
  polycountSummary = { average: 0, max: 0, min: 0, countedProducts: 0 },
  trustedServerCount = 0,
}: HeroSectionProps) {
  const { hero } = settings;
  const [liveStats, setLiveStats] = useState<StatItem[]>(settings.stats);
  const [statsEditorOpen, setStatsEditorOpen] = useState(false);
  const { openDiscordModal } = useDiscordModal();
  const { locale, t, translateStatLabel } = useLanguage();
  const { isAdmin, editMode } = useAuth();
  const { openCreateProduct } = useAdminEdit();

  const visibleStats = liveStats.filter((s) => s.visible !== false);
  const hiddenCount = liveStats.length - visibleStats.length;

  const subtitle =
    locale !== "th" && hero.subtitle === translations.th.hero.defaultSubtitle
      ? t.hero.defaultSubtitle
      : hero.subtitle;
  const ctaButtonText =
    locale !== "th" && hero.ctaButtonText === translations.th.hero.defaultCtaButton
      ? t.hero.defaultCtaButton
      : hero.ctaButtonText;
  const discordButtonText =
    locale !== "th" && hero.discordButtonText === translations.th.hero.defaultDiscordButton
      ? t.hero.defaultDiscordButton
      : hero.discordButtonText;

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Radial glow background behind hero (zero-blur GPU friendly) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[640px] ambient-glow pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            {/* Tagline Badge */}
            <ScrollReveal delay={0.1}>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-2/90 border border-border text-xs text-text shadow-card">
                  <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
                  <span className="font-semibold tracking-wider uppercase text-text-muted">
                    {hero.badgeText || hero.titlePrefix}
                  </span>
                  <span className="text-border">|</span>
                  <span className="text-accent flex items-center gap-1 font-medium">
                    <Sparkles className="w-3.5 h-3.5" /> {t.hero.highPerformance}
                  </span>
                </div>

                {editMode && (
                  <>
                    <Link
                      href="/admin/settings"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/15 hover:bg-accent/25 border border-accent/40 text-accent text-xs font-semibold transition-colors"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>แก้ไขหน้าแรก</span>
                    </Link>
                    <button
                      type="button"
                      onClick={openCreateProduct}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>เพิ่มสินค้าใหม่</span>
                    </button>
                  </>
                )}
              </div>
            </ScrollReveal>

            {/* Huge Title with Accent-colored brand word */}
            <ScrollReveal delay={0.2}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-text leading-[1.1] uppercase">
                <span>{hero.titlePrefix} </span>
                <span className="text-accent relative inline-block drop-shadow-[0_0_35px_var(--accent-glow)]">
                  {hero.brandWord}
                </span>{" "}
                <br className="hidden sm:inline" />
                <span>{hero.titleSuffix}</span>
              </h1>
            </ScrollReveal>

            {/* Localized Subtitle */}
            <ScrollReveal delay={0.3}>
              <p className="mt-6 text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            </ScrollReveal>

            {/* Action Buttons: "Browse products" pill button + Discord modal button */}
            <ScrollReveal delay={0.4}>
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link href="/products">
                  <Button size="lg" variant="primary" className="shadow-glow-lg font-semibold">
                    <span>{ctaButtonText}</span>
                    <ArrowRight className="w-5 h-5 ml-1 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>

                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2.5"
                  onClick={openDiscordModal}
                >
                  <DiscordIcon className="w-5 h-5 text-accent" />
                  <span>{discordButtonText}</span>
                </Button>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Floating 3D Showcase */}
          <div className="lg:col-span-5 w-full flex justify-center">
            <ScrollReveal delay={0.3} duration={0.8} yOffset={30} className="w-full">
              <Hero3DViewer
                showcaseProducts={showcaseProducts}
                modelUrl={featuredProduct?.model_url || "/models/sample-prop.glb"}
                productName={featuredProduct?.name || "Lowpoly Studio 3D Showcase"}
                productSlug={featuredProduct?.slug}
                productTags={featuredProduct?.tags}
                pedGender={featuredProduct?.ped_gender}
                posterUrl={featuredProduct?.thumbnail_url}
              />
            </ScrollReveal>
          </div>
        </div>

        {/* Animated Stat Counters + Inline Admin Stats/Polycount Quick Editor */}
        <ScrollReveal delay={0.5} yOffset={20}>
          <div className="mt-20 pt-10 border-t border-border">
            {isAdmin && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-surface/80 border border-accent/30">
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  <span className="font-semibold text-accent">แผงควบคุมสถิติหน้าแรก (Admin)</span>
                  <span className="opacity-40">•</span>
                  <span>
                    Polycount เฉลี่ยในร้าน:{" "}
                    <strong className="text-text font-mono">
                      {polycountSummary.average.toLocaleString()} tris
                    </strong>{" "}
                    ({polycountSummary.countedProducts} สินค้า)
                  </span>
                  {hiddenCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-2 border border-border text-[11px]">
                      <EyeOff className="w-3 h-3" />
                      ซ่อนอยู่ {hiddenCount} รายการ
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStatsEditorOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-glow transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>แก้ไขสถิติ / คำนวณ Polycount</span>
                  </button>
                </div>
              </div>
            )}

            <div
              className={cn(
                "grid gap-8 lg:gap-12",
                visibleStats.length <= 2
                  ? "grid-cols-2"
                  : visibleStats.length === 3
                    ? "grid-cols-2 md:grid-cols-3"
                    : "grid-cols-2 md:grid-cols-4"
              )}
            >
              {visibleStats.map((stat) => (
                <StatCounter
                  key={stat.id}
                  value={stat.value}
                  label={translateStatLabel(stat.id, stat.label)}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {statsEditorOpen && (
        <HomeStatsQuickEditorModal
          initialStats={liveStats}
          totalModelCount={totalModelCount}
          polycountSummary={polycountSummary}
          trustedServerCount={trustedServerCount}
          onClose={() => setStatsEditorOpen(false)}
          onSaved={(nextStats) => setLiveStats(nextStats)}
        />
      )}
    </section>
  );
}
