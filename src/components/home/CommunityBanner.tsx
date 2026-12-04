"use client";

import { Disc as DiscordIcon, ArrowRight, ShieldCheck, Zap, Youtube } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";

export function CommunityBanner({ youtubeUrl }: { youtubeUrl?: string } = {}) {
  const { openDiscordModal } = useDiscordModal();
  const { t } = useLanguage();
  const resolvedYoutube = youtubeUrl ?? siteConfig.social.youtube;

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative rounded-card-lg bg-gradient-to-r from-surface to-surface-2 border border-accent/30 p-8 sm:p-14 overflow-hidden shadow-glow">
            {/* Glow accent overlay */}
            <div className="absolute -top-16 -right-16 w-[440px] h-[440px] ambient-glow pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 flex flex-col gap-4">
                <div className="flex items-center gap-3 text-accent text-xs font-semibold uppercase tracking-wider">
                  <span className="flex h-2 w-2 rounded-full bg-accent animate-ping" />
                  <span>{t.communityBanner.eyebrow}</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
                  {t.communityBanner.title}
                </h3>

                <p className="text-text-muted text-sm sm:text-base max-w-xl leading-relaxed">
                  {t.communityBanner.description}
                </p>

                <div className="flex flex-wrap items-center gap-6 mt-2 text-xs text-text-muted">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-accent" />
                    <span>{t.communityBanner.feature1}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    <span>{t.communityBanner.feature2}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-start lg:justify-end gap-3">
                <Button
                  size="lg"
                  variant="primary"
                  className="w-full sm:w-auto shadow-glow-lg font-semibold gap-3"
                  onClick={openDiscordModal}
                >
                  <DiscordIcon className="w-5 h-5" />
                  <span>{t.communityBanner.ctaButton}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                {resolvedYoutube && (
                  <a
                    href={resolvedYoutube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 h-11 px-5 rounded-full bg-surface-2/90 hover:bg-red-500/15 border border-border hover:border-red-500/45 text-sm font-semibold text-text hover:text-red-300 transition-colors w-full sm:w-auto"
                  >
                    <Youtube className="w-4 h-4 text-red-400" />
                    <span>{t.youtube.channelButton}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
