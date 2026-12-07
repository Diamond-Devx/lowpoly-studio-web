"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LOCALES,
  translations,
  type Locale,
  type TranslationDictionary,
} from "@/lib/i18n/translations";
import type { PedGender, PriceMode, ProductImageKind } from "@/types/product";

const STORAGE_KEY = "lp_locale";
const COOKIE_KEY = "lp_locale";

function isValidLocale(value: unknown): value is Locale {
  return value === "th" || value === "en" || value === "ru";
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslationDictionary;
  formatGender: (gender: PedGender) => string;
  formatPriceLocalized: (price?: number, priceMode?: PriceMode) => string;
  translateCategory: (slug?: string, fallbackName?: string) => string;
  translateImageLabel: (kind?: ProductImageKind, fallbackLabel?: string) => string;
  translateProductDescription: (slug: string, fallbackDescription: string) => string;
  translateBundleDescription: (slug: string, fallbackDescription: string) => string;
  translateStatLabel: (id: string, fallbackLabel: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLocale(saved)) {
        setLocaleState(saved);
        return;
      }
      // Fallback to cookie if localStorage is empty
      const cookieMatch = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([^;]+)`));
      if (cookieMatch && isValidLocale(cookieMatch[1])) {
        setLocaleState(cookieMatch[1]);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const meta = LOCALES.find((l) => l.code === locale);
    document.documentElement.lang = meta?.htmlLang ?? locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      document.cookie = `${COOKIE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  const t = translations[locale];

  const formatGender = useCallback(
    (gender: PedGender): string => {
      return t.product.gender[gender] ?? t.product.gender.both;
    },
    [t]
  );

  const formatPriceLocalized = useCallback(
    (price?: number, priceMode?: PriceMode): string => {
      if (priceMode === "contact") {
        return t.product.inquirePrice;
      }
      if (priceMode === "free") {
        return t.product.free;
      }
      if (priceMode === "buy") {
        if (price !== undefined && price !== null && price > 0) {
          const numLocale = locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "th-TH";
          return `฿${price.toLocaleString(numLocale)}`;
        }
        return t.product.buyLabel;
      }
      if (price === undefined || price === null) {
        return t.product.inquirePrice;
      }
      if (price === 0) {
        return t.product.free;
      }
      const numLocale = locale === "ru" ? "ru-RU" : locale === "en" ? "en-US" : "th-TH";
      return `฿${price.toLocaleString(numLocale)}`;
    },
    [locale, t]
  );

  const translateCategory = useCallback(
    (slug?: string, fallbackName?: string): string => {
      const normalizedSlug = slug?.toLowerCase().trim();
      if (normalizedSlug && t.product.categories[normalizedSlug]) {
        return t.product.categories[normalizedSlug];
      }
      const normalizedName = fallbackName?.toLowerCase().trim();
      if (normalizedName && t.product.categories[normalizedName]) {
        return t.product.categories[normalizedName];
      }
      return fallbackName || t.product.fashionPropFallback;
    },
    [t]
  );

  const translateImageLabel = useCallback(
    (kind?: ProductImageKind, fallbackLabel?: string): string => {
      if (kind === "standalone") {
        if (!fallbackLabel || fallbackLabel === "รูปเดี่ยว (01)") {
          return t.product.standaloneTag;
        }
      }
      if (kind === "group") {
        if (!fallbackLabel || fallbackLabel === "รูปรวม (G01)") {
          return t.product.groupTag;
        }
      }
      if (fallbackLabel === "ภาพเพิ่มเติม") {
        return t.product.extraImage;
      }
      return fallbackLabel || t.product.extraImage;
    },
    [t]
  );

  const translateProductDescription = useCallback(
    (slug: string, fallbackDescription: string): string => {
      if (locale === "th") return fallbackDescription;
      if (t.mockProductDescriptions[slug]) return t.mockProductDescriptions[slug];
      if (slug.startsWith("angel-wings-")) {
        return locale === "ru"
          ? "Светящиеся крылья ангела в стиле фэнтези для крепления на спину персонажа FiveM. Оптимизированная геометрия, яркое свечение в темноте и стабильный FPS."
          : "Glowing fantasy Angel Wings prop crafted for FiveM back attachment. Lightweight geometry, vibrant night glow, and zero FPS drop.";
      }
      if (slug.startsWith("holy-aura-")) {
        return locale === "ru"
          ? "Анимированный светящийся нимб Holy Aura над головой персонажа FiveM. Плавная UV-анимация свечения и лёгкая оптимизация для любых серверов."
          : "Animated glowing Holy Aura halo floating above your FiveM character's head with smooth UV light animation and server-friendly polycount.";
      }
      if (slug.startsWith("xmas-aura-")) {
        return locale === "ru"
          ? "Праздничная новогодняя аура с вращающимся кольцом Orbit вокруг персонажа и эффектом частиц Trail FX при ходьбе и беге в FiveM."
          : "Festive Christmas Aura featuring rotating Orbit light rings around your character plus automatic Particle Trail FX while walking or running in FiveM.";
      }
      if (slug.startsWith("zodiac-aura-")) {
        return locale === "ru"
          ? "Светящаяся аура знака зодиака из коллекции LOWPOLY AURA ZODIAC COLLECTION для FiveM (файл частиц .ypt с эффектами Idle + Trail FX без нагрузки на FPS)."
          : "Glowing Zodiac sign particle aura from LOWPOLY AURA ZODIAC COLLECTION for FiveM (.ypt Idle + Trail FX, lightweight with official in-game YouTube preview).";
      }
      return fallbackDescription;
    },
    [locale, t]
  );

  const translateBundleDescription = useCallback(
    (slug: string, fallbackDescription: string): string => {
      if (locale === "th") return fallbackDescription;
      return t.mockBundleDescriptions[slug] || fallbackDescription;
    },
    [locale, t]
  );

  const translateStatLabel = useCallback(
    (id: string, fallbackLabel: string): string => {
      if (locale === "th") return fallbackLabel;
      const defaultThai = translations.th.hero.stats[id];
      // Only override if it matches the default Thai label (preserves custom admin labels)
      if (defaultThai && fallbackLabel === defaultThai && t.hero.stats[id]) {
        return t.hero.stats[id];
      }
      return fallbackLabel;
    },
    [locale, t]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      formatGender,
      formatPriceLocalized,
      translateCategory,
      translateImageLabel,
      translateProductDescription,
      translateBundleDescription,
      translateStatLabel,
    }),
    [
      locale,
      setLocale,
      t,
      formatGender,
      formatPriceLocalized,
      translateCategory,
      translateImageLabel,
      translateProductDescription,
      translateBundleDescription,
      translateStatLabel,
    ]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
