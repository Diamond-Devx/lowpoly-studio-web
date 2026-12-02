import { mockSiteSettings } from "@/data/mock";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import { SiteSettings, StatItem } from "@/types/product";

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

/**
 * Syncs home page stats with real database counts:
 * - `stat-1` always displays the live published model count from the database.
 * - Legacy placeholder seed values (120+, 85+, < 5000, 99%) are reset to 0.
 * - Zero values omit misleading prefixes/suffixes like "+" or "< ".
 */
export function resolveHomeStats(stats: StatItem[], publishedModelCount: number): StatItem[] {
  const baseStats =
    Array.isArray(stats) && stats.length > 0 && !isLegacyPlaceholderStats(stats)
      ? stats
      : mockSiteSettings.stats;

  return baseStats.map((stat) => {
    if (stat.id === "stat-1") {
      return {
        ...stat,
        value: publishedModelCount,
        prefix: "",
        suffix: "",
      };
    }

    if (stat.value === 0) {
      return {
        ...stat,
        prefix: "",
        suffix: stat.suffix === "%" ? "%" : "",
      };
    }

    return stat;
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
        ...mockSiteSettings.social,
        ...(social || {}),
        discord: resolvedDiscord,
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
