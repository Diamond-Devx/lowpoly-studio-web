"use client";

import Link from "next/link";
import {
  ShieldCheck,
  FileText,
  AlertTriangle,
  Lock,
  Scale,
  Disc as DiscordIcon,
  ArrowLeft,
  Server,
  Ban,
  Info,
  Headphones,
  Heart,
} from "lucide-react";
import { DiscordButton } from "@/components/ui/DiscordTrigger";
import { LegalControls } from "@/components/legal/LegalControls";
import { useLanguage } from "@/context/LanguageContext";
import { legalTranslations } from "@/lib/i18n/legal";
import { cn } from "@/lib/utils";

const HIGHLIGHT_ICONS = [Lock, Server, Scale, Headphones] as const;

export function LegalView() {
  const { locale } = useLanguage();
  const content = legalTranslations[locale];
  const { r1, r2, r3, r4, r5 } = content.rules;

  return (
    <div
      id="legal-root"
      className="relative min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* Decorative Background Glows */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-3/4 max-w-4xl h-80 ambient-glow-soft pointer-events-none" />
      <div className="absolute top-96 right-0 w-[440px] h-[440px] ambient-glow-soft pointer-events-none" />

      {/* Top Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>{content.backToHome}</span>
        </Link>
        <span className="text-xs font-mono text-text-muted bg-surface-2 px-3 py-1.5 rounded-full border border-border">
          {content.officialStoreTag}
        </span>
      </div>

      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{content.headerBadge}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text tracking-tight mb-4">
          {content.headerTitlePrefix}{" "}
          <span className="text-accent">{content.headerTitleAccent}</span>
        </h1>
        <p className="text-text-muted text-sm sm:text-base leading-relaxed">
          {content.headerSubtitle}
        </p>
      </div>

      {/* Key Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {content.highlights.map((item, idx) => {
          const Icon = HIGHLIGHT_ICONS[idx] ?? ShieldCheck;
          const isPenalty = idx === 2;
          return (
            <div
              key={item.title}
              className={cn(
                "glass-card p-5 rounded-2xl border flex flex-col gap-2",
                isPenalty ? "border-red-500/30" : "border-border/80"
              )}
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-xl border flex items-center justify-center mb-1",
                  isPenalty
                    ? "bg-red-500/10 border-red-500/25 text-red-400"
                    : "bg-accent/10 border-accent/20 text-accent"
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-sm text-text">{item.title}</h3>
              <p className="text-xs text-text-muted leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* Search & Print Bar */}
      <LegalControls />

      {/* Main Content Layout with Sticky Quick-Jump Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Quick Jump Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="sticky top-28 glass-card p-5 rounded-2xl border border-border flex flex-col gap-4">
            <h4 className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-3.5 h-3.5" />
              <span>{content.sidebar.tocTitle}</span>
            </h4>

            <div className="flex flex-col gap-2 text-xs text-text-muted">
              <span className="font-semibold text-[11px] uppercase tracking-wider text-accent/90">
                {content.sidebar.rulesHeading}
              </span>
              {content.sidebar.links.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={cn(
                    "hover:text-accent transition-colors py-1",
                    link.emphasis === "strong" && "font-medium text-text",
                    link.emphasis === "danger" && "font-medium text-red-400"
                  )}
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <DiscordButton
                variant="secondary"
                size="sm"
                className="w-full text-xs justify-center"
              >
                <DiscordIcon className="w-3.5 h-3.5" />
                <span>{content.sidebar.contactAdmin}</span>
              </DiscordButton>
            </div>
          </div>
        </aside>

        {/* Rules Document Column */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Introductory Agreement Banner */}
          <div className="glass-card p-6 rounded-2xl border border-accent/30 bg-surface/60">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div className="text-sm text-text-muted leading-relaxed space-y-1.5">
                <p className="text-text font-semibold">{content.introTitle}</p>
                <p>{content.introBody}</p>
              </div>
            </div>
          </div>

          {/* [1] OWNERSHIP */}
          <section
            id="r-1"
            className="glass-card p-6 sm:p-7 rounded-2xl border border-accent/30 bg-surface/70 scroll-mt-28"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-accent uppercase tracking-widest">
                  [{r1.number}] · {r1.subtitle}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-text">{r1.title}</h2>
              </div>
            </div>
            <p className="text-sm sm:text-base text-text-muted leading-relaxed">{r1.body}</p>
          </section>

          {/* [2] LICENCE */}
          <section
            id="r-2"
            className="glass-card p-6 sm:p-7 rounded-2xl border border-border/80 scroll-mt-28"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent shrink-0">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-accent uppercase tracking-widest">
                  [{r2.number}] · {r2.subtitle}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-text">{r2.title}</h2>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-surface-2 border border-border text-sm sm:text-base text-text font-medium">
              {r2.body}
            </div>
          </section>

          {/* [3] NOT ALLOWED */}
          <section
            id="r-3"
            className="glass-card p-6 sm:p-7 rounded-2xl border border-red-500/30 bg-red-950/10 scroll-mt-28"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <Ban className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-red-400 uppercase tracking-widest">
                  [{r3.number}] · {r3.subtitle}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-text">{r3.title}</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm text-text-muted">
              {r3.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-2/80 border border-border"
                >
                  <span className="w-6 h-6 rounded-lg bg-red-500/20 text-red-400 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed text-text">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* [4] PENALTY */}
          <section
            id="r-4"
            className="glass-card p-6 sm:p-7 rounded-2xl border border-red-500/40 bg-red-950/15 scroll-mt-28"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-red-400 uppercase tracking-widest">
                  [{r4.number}] · {r4.subtitle}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-text">{r4.title}</h2>
              </div>
            </div>

            <p className="text-sm sm:text-base text-text-muted leading-relaxed mb-4">
              {r4.lead}
            </p>

            <div className="flex flex-col gap-2.5">
              {r4.items.map((item, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex items-start gap-3 p-3.5 rounded-xl border text-sm sm:text-base leading-relaxed",
                    idx === 0
                      ? "bg-red-500/15 border-red-500/40 text-red-200 font-semibold"
                      : "bg-surface-2/80 border-red-500/20 text-text"
                  )}
                >
                  <Scale className="w-4 h-4 text-red-400 shrink-0 mt-1" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* [5] SUPPORT */}
          <section
            id="r-5"
            className="glass-card p-6 sm:p-7 rounded-2xl border border-accent/35 bg-surface/70 scroll-mt-28"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-accent uppercase tracking-widest">
                  [{r5.number}] · {r5.subtitle}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-text">{r5.title}</h2>
              </div>
            </div>

            <div className="space-y-2.5 text-sm sm:text-base text-text-muted leading-relaxed mb-5">
              {r5.lines.map((line, idx) => (
                <p key={idx} className={idx === 0 ? "text-text font-medium" : undefined}>
                  {line}
                </p>
              ))}
            </div>

            <DiscordButton variant="secondary" size="sm" className="gap-2">
              <DiscordIcon className="w-4 h-4 text-accent" />
              <span>{r5.discordCta}</span>
            </DiscordButton>
          </section>

          {/* Bottom Thank You & Copyright Banner */}
          <div className="glass-card p-6 rounded-2xl border border-border/80 text-center flex flex-col items-center gap-2 text-xs sm:text-sm text-text-muted">
            <div className="inline-flex items-center gap-2 text-text font-semibold">
              <Heart className="w-4 h-4 text-accent" />
              <span>{content.thankYou}</span>
            </div>
            <p className="font-mono text-xs text-text-muted">{content.copyright}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
