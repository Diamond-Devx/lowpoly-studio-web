import { mockSiteSettings } from "@/data/mock";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import {
  LeaderboardEntry,
  PolycountSummary,
  PriceMode,
  Product,
  PromoOption,
  SiteSettings,
  StatItem,
  TrustedServerItem,
} from "@/types/product";

interface SiteSettingRow {
  key: string;
  value: unknown;
}

const DEPRECATED_DISCORD_URLS = new Set([
  "https://discord.gg/MvpcTYDCbE",
]);

const LEGACY_PLACEHOLDER_STAT_VALUES: Record<string, number> = {
  "stat-1": 120,
  "stat-2": 85,
  "stat-3": 5000,
  "stat-4": 99,
};

function isLegacyPlaceholderStats(stats: StatItem[]): boolean {
  if (stats.length !== 4) return false;
  return stats.every((item) => LEGACY_PLACEHOLDER_STAT_VALUES[item.id] === item.value);
}

export function computeStorePolycountSummary(products: Product[]): PolycountSummary {
  const values = products
    .map((p) => p.polycount)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v) && v > 0);

  if (values.length === 0) {
    return { average: 0, max: 0, min: 0, countedProducts: 0 };
  }

  const sum = values.reduce((acc, v) => acc + v, 0);
  return {
    average: Math.round(sum / values.length),
    max: Math.max(...values),
    min: Math.min(...values),
    countedProducts: values.length,
  };
}

/**
 * Syncs home page stats with real database counts:
 * - `stat-1` (or autoMode === "model_count") displays the live published model count.
 * - `autoMode === "avg_polycount"` displays live average polycount across store products.
 * - `autoMode === "max_polycount"` displays live max polycount across store products.
 * - `autoMode === "trusted_servers"` displays live trusted server count.
 * - Legacy placeholder seed values (120+, 85+, < 5000, 99%) are reset to 0.
 * - Zero values omit misleading prefixes/suffixes like "+" or "< ".
 */
export function resolveHomeStats(
  stats: StatItem[],
  publishedModelCount: number,
  options?: {
    polycountSummary?: PolycountSummary;
    trustedServerCount?: number;
  }
): StatItem[] {
  const baseStats =
    Array.isArray(stats) && stats.length > 0 && !isLegacyPlaceholderStats(stats)
      ? stats
      : mockSiteSettings.stats;

  return baseStats.map((stat) => {
    const visible = stat.visible !== false;
    const autoMode = stat.autoMode ?? (stat.id === "stat-1" ? "model_count" : "manual");

    if (autoMode === "model_count") {
      return {
        ...stat,
        visible,
        autoMode,
        value: publishedModelCount,
        prefix: stat.prefix || "",
        suffix: stat.suffix || "",
      };
    }

    if (autoMode === "avg_polycount" && options?.polycountSummary) {
      return {
        ...stat,
        visible,
        autoMode,
        value: options.polycountSummary.average,
      };
    }

    if (autoMode === "max_polycount" && options?.polycountSummary) {
      return {
        ...stat,
        visible,
        autoMode,
        value: options.polycountSummary.max,
      };
    }

    if (autoMode === "trusted_servers" && typeof options?.trustedServerCount === "number") {
      return {
        ...stat,
        visible,
        autoMode,
        value: options.trustedServerCount,
      };
    }

    if (stat.value === 0) {
      return {
        ...stat,
        visible,
        autoMode,
        prefix: "",
        suffix: stat.suffix === "%" ? "%" : "",
      };
    }

    return {
      ...stat,
      visible,
      autoMode,
    };
  });
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return mockSiteSettings;
  }

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");

    if (error || !data || data.length === 0) {
      return mockSiteSettings;
    }

    const map = new Map<string, unknown>();
    for (const row of data as SiteSettingRow[]) {
      map.set(row.key, row.value);
    }

    const hero = map.get("hero") as Partial<SiteSettings["hero"]> | undefined;
    const stats = map.get("stats") as StatItem[] | undefined;
    const social = map.get("social") as Partial<SiteSettings["social"]> | undefined;
    const footer = map.get("footer") as Partial<SiteSettings["footer"]> | undefined;

    const resolvedDiscord =
      social?.discord && !DEPRECATED_DISCORD_URLS.has(social.discord.trim())
        ? social.discord
        : mockSiteSettings.social.discord;

    const resolvedYoutube =
      typeof social?.youtube === "string"
        ? social.youtube.trim() || undefined
        : mockSiteSettings.social.youtube;

    const resolvedStats =
      Array.isArray(stats) && stats.length > 0 && !isLegacyPlaceholderStats(stats)
        ? stats
        : mockSiteSettings.stats;

    return {
      hero: {
        ...mockSiteSettings.hero,
        ...(hero || {}),
      },
      stats: resolvedStats,
      social: {
        discord: resolvedDiscord,
        youtube: resolvedYoutube,
      },
      footer: {
        ...mockSiteSettings.footer,
        ...(footer || {}),
      },
    };
  } catch {
    return mockSiteSettings;
  }
}

/**
 * Reads optional per-product YouTube URL overrides stored in `site_settings`
 * under key `"product_videos"` (`Record<slug, string>`).
 * Using `site_settings` avoids requiring a breaking SQL column migration on `products`.
 */
export async function getProductVideosMap(): Promise<Record<string, string>> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return {};

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "product_videos")
      .maybeSingle();

    if (error || !data || !data.value || typeof data.value !== "object" || Array.isArray(data.value)) {
      return {};
    }

    const result: Record<string, string> = {};
    for (const [slug, val] of Object.entries(data.value as Record<string, unknown>)) {
      if (typeof val === "string") {
        result[slug] = val.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}

function parsePriceModeMap(raw: unknown): Record<string, PriceMode> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, PriceMode> = {};
  for (const [slug, val] of Object.entries(raw as Record<string, unknown>)) {
    if (val === "buy" || val === "contact" || val === "free") {
      result[slug] = val;
    }
  }
  return result;
}

export async function getProductPriceModesMap(): Promise<Record<string, PriceMode>> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return {};
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "product_price_modes")
      .maybeSingle();
    if (error || !data) return {};
    return parsePriceModeMap(data.value);
  } catch {
    return {};
  }
}

export async function getBundlePriceModesMap(): Promise<Record<string, PriceMode>> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return {};
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "bundle_price_modes")
      .maybeSingle();
    if (error || !data) return {};
    return parsePriceModeMap(data.value);
  } catch {
    return {};
  }
}

export async function getLeaderboardEntries(): Promise<LeaderboardEntry[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "leaderboard")
      .maybeSingle();
    if (error || !data || !Array.isArray(data.value)) return [];
    return (data.value as LeaderboardEntry[])
      .filter((item) => item && typeof item.name === "string" && item.name.trim().length > 0)
      .map((item, idx) => ({
        id: item.id || `lb-${idx + 1}`,
        name: item.name.trim(),
        type: (item.type === "customer" ? "customer" : "server") as "server" | "customer",
        avatarUrl: typeof item.avatarUrl === "string" ? item.avatarUrl.trim() || undefined : undefined,
        amount: Number.isFinite(Number(item.amount)) ? Math.max(0, Number(item.amount)) : 0,
        badge: typeof item.badge === "string" ? item.badge.trim() || undefined : undefined,
        note: typeof item.note === "string" ? item.note.trim() || undefined : undefined,
      }))
      .sort((a, b) => b.amount - a.amount);
  } catch {
    return [];
  }
}

export async function getTrustedServers(): Promise<TrustedServerItem[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "trusted_servers")
      .maybeSingle();
    if (error || !data || !Array.isArray(data.value)) return [];
    return (data.value as TrustedServerItem[])
      .filter((item) => item && typeof item.name === "string" && item.name.trim().length > 0)
      .map((item, idx) => ({
        id: item.id || `srv-${idx + 1}`,
        name: item.name.trim(),
        logoUrl: typeof item.logoUrl === "string" ? item.logoUrl.trim() || undefined : undefined,
        description:
          typeof item.description === "string" ? item.description.trim() || undefined : undefined,
        discordUrl:
          typeof item.discordUrl === "string" ? item.discordUrl.trim() || undefined : undefined,
        totalSpent:
          item.totalSpent !== undefined && item.totalSpent !== null && Number.isFinite(Number(item.totalSpent))
            ? Math.max(0, Number(item.totalSpent))
            : undefined,
      }));
  } catch {
    return [];
  }
}

export const DEFAULT_PROMO_OPTIONS: PromoOption[] = [
  {
    id: "promo-welcome-10",
    code: "WELCOME10",
    title: "ส่วนลดลูกค้าใหม่ 10%",
    description: "ลดทันที 10% สำหรับการสั่งซื้อครั้งแรกในนามเซิร์ฟเวอร์หรือลูกค้าใหม่",
    discountType: "percent",
    discountValue: 10,
    minAmount: 0,
    isActive: true,
  },
  {
    id: "promo-bundle-15",
    code: "PACK15",
    title: "ส่วนลดเหมาเซต / สั่งซื้อครบ ฿2,000 ลด 15%",
    description: "เมื่อสั่งซื้อรวมตั้งแต่ ฿2,000 ขึ้นไป รับส่วนลดพิเศษ 15%",
    discountType: "percent",
    discountValue: 15,
    minAmount: 2000,
    isActive: true,
  },
  {
    id: "promo-vip-300",
    code: "VIP300",
    title: "ส่วนลดพิเศษลูกค้าประจำ ฿300",
    description: "ลดทันที ฿300 สำหรับลูกค้าเก่าหรือเซิร์ฟเวอร์พาร์ทเนอร์ (ขั้นต่ำ ฿1,500)",
    discountType: "fixed",
    discountValue: 300,
    minAmount: 1500,
    isActive: true,
  },
];

export async function getPromoOptions(): Promise<PromoOption[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_PROMO_OPTIONS;
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "chat_promotions")
      .maybeSingle();
    if (error || !data || !Array.isArray(data.value)) return DEFAULT_PROMO_OPTIONS;
    return (data.value as PromoOption[])
      .filter((item) => item && typeof item.title === "string" && item.title.trim().length > 0)
      .map((item, idx) => ({
        id: item.id || `promo-${idx + 1}`,
        code: typeof item.code === "string" ? item.code.trim().toUpperCase() || undefined : undefined,
        title: item.title.trim(),
        description: typeof item.description === "string" ? item.description.trim() : "",
        discountType: (item.discountType === "fixed" ? "fixed" : "percent") as "percent" | "fixed",
        discountValue: Number.isFinite(Number(item.discountValue))
          ? Math.max(0, Number(item.discountValue))
          : 0,
        minAmount:
          item.minAmount !== undefined && item.minAmount !== null && Number.isFinite(Number(item.minAmount))
            ? Math.max(0, Number(item.minAmount))
            : 0,
        isActive: item.isActive !== false,
      }));
  } catch {
    return DEFAULT_PROMO_OPTIONS;
  }
}
