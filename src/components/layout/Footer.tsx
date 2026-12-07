"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Disc as DiscordIcon, ArrowUpRight, Youtube } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/i18n/translations";
import { SiteSettings } from "@/types/product";

export function Footer({ settings }: { settings?: SiteSettings } = {}) {
  const pathname = usePathname();
  const { openDiscordModal } = useDiscordModal();
  const { locale, t } = useLanguage();
  const rawFooterText = settings?.footer.tagline || siteConfig.footer.text;
  const footerText =
    locale !== "th" && rawFooterText === translations.th.footer.defaultTagline
      ? t.footer.defaultTagline
      : rawFooterText;
  const footerCopyright = settings?.footer.copyright || siteConfig.footer.copyright;
  const youtubeUrl = settings?.social.youtube ?? siteConfig.social.youtube;

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-surface/60 backdrop-blur-md relative overflow-hidden">
      {/* Soft background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-56 ambient-glow-soft pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <Link
              href="/"
              className="flex items-center gap-3 group focus:outline-none"
              aria-label={`${siteConfig.name} Home`}
            >
              <div className="relative w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center border border-border/80 bg-surface-2 transition-all duration-300 group-hover:border-accent/60">
                <Image
                  src="/logo-192.png"
                  alt={siteConfig.name}
                  width={40}
                  height={40}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span className="font-bold text-lg tracking-wider text-text uppercase flex items-center gap-1.5">
                <span>{siteConfig.brandWord}</span>
                <span className="text-accent font-extrabold">Studio</span>
              </span>
            </Link>
            <p className="text-text-muted text-sm max-w-md leading-relaxed">
              {footerText}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <button
                type="button"
                onClick={openDiscordModal}
                className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center text-text-muted hover:text-accent hover:border-accent/40 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
                aria-label="Discord"
              >
                <DiscordIcon className="w-5 h-5" />
              </button>
              {youtubeUrl && (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-surface-2 border border-border flex items-center justify-center text-text-muted hover:text-red-400 hover:border-red-500/40 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                  aria-label="YouTube Lowpoly Studio"
                  title="YouTube @lowpolystudio_fivem"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-text uppercase tracking-wider">
              {t.footer.quickLinksTitle}
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-text-muted">
              <li>
                <Link href="/" className="hover:text-accent transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-accent transition-colors">
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-accent transition-colors">
                  {t.nav.faq}
                </Link>
              </li>
              <li>
                <Link href="/legal" className="hover:text-accent transition-colors">
                  {t.nav.legal}
                </Link>
              </li>
              <li>
                <Link href="/topup" className="hover:text-accent transition-colors inline-flex items-center gap-1.5">
                  <span>{t.nav.topup}</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-[10px] text-amber-300">
                    {t.nav.topupSoon}
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-accent transition-colors">
                  {t.nav.support}
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Contact */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-text uppercase tracking-wider">
              {t.footer.communityTitle}
            </h4>
            <p className="text-sm text-text-muted leading-relaxed">
              {t.footer.communityDescription}
            </p>
            <button
              type="button"
              onClick={openDiscordModal}
              className="inline-flex items-center gap-2 text-sm text-accent hover:underline font-medium mt-1 text-left focus:outline-none"
            >
              <span>{t.footer.joinDiscord}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            {youtubeUrl && (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-red-400 transition-colors font-medium text-left"
              >
                <Youtube className="w-4 h-4 text-red-400 shrink-0" />
                <span>YouTube (@lowpolystudio_fivem)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>{footerCopyright}</p>
          <p className="font-mono text-[11px]">{t.footer.bottomTagline}</p>
        </div>
      </div>
    </footer>
  );
}
