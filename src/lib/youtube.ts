export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@lowpolystudio_fivem";
export const YOUTUBE_CHANNEL_HANDLE = "@lowpolystudio_fivem";

export interface YouTubeChannelVideo {
  id: string;
  url: string;
  title: string;
  duration: string;
  collectionKey: "angel_wings" | "holy_aura" | "xmas_aura" | "zodiac_aura";
}

/**
 * Verified videos from https://www.youtube.com/@lowpolystudio_fivem
 * Used strictly for exact name/collection matching — unrelated items receive NO video.
 */
export const YOUTUBE_CHANNEL_VIDEOS: YouTubeChannelVideo[] = [
  {
    id: "-PIQ5P5DFoM",
    url: "https://www.youtube.com/watch?v=-PIQ5P5DFoM",
    title: "Lowpoly Studio - FASHION ANGELWINGS COLLECTION (FIVEM)",
    duration: "1:34",
    collectionKey: "angel_wings",
  },
  {
    id: "QMZg8JerSEs",
    url: "https://www.youtube.com/watch?v=QMZg8JerSEs",
    title: "Lowpoly Studio - FASHION HOLY COLLECTION (FIVEM)",
    duration: "0:48",
    collectionKey: "holy_aura",
  },
  {
    id: "gSUK0Pwl7-c",
    url: "https://www.youtube.com/watch?v=gSUK0Pwl7-c",
    title: "Lowpoly Studio - AURA XMAS COLLECTION (FIVEM)",
    duration: "0:50",
    collectionKey: "xmas_aura",
  },
  {
    id: "Cqvexh_kHaM",
    url: "https://www.youtube.com/watch?v=Cqvexh_kHaM",
    title: "Lowpoly Studio - AURA ZODIAC COLLECTION (FIVEM)",
    duration: "2:02",
    collectionKey: "zodiac_aura",
  },
];

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from standard watch, youtu.be, shorts, or embed URLs.
 */
export function extractYouTubeVideoId(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const seg = parsed.pathname.split("/").filter(Boolean)[0];
      return seg && YOUTUBE_ID_REGEX.test(seg) ? seg : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = parsed.searchParams.get("v");
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["embed", "shorts", "live", "v"].includes(parts[0])) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(rawUrl?: string | null): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

export function getYouTubeWatchUrl(rawUrl?: string | null): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://www.youtube.com/watch?v=${id}`;
}

export function getYouTubeThumbnailUrl(rawUrl?: string | null): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/**
 * Matches a product or bundle ONLY when its slug/name corresponds directly to
 * one of the official @lowpolystudio_fivem collection videos.
 * Non-matching products (e.g., Voxel Alien, Voxel Duck) strictly return undefined.
 */
export function getDefaultMatchedVideo(
  slug?: string | null,
  name?: string | null
): YouTubeChannelVideo | undefined {
  const haystack = `${slug || ""} ${name || ""}`.toLowerCase();
  if (!haystack.trim()) return undefined;

  if (
    haystack.includes("angel-wings") ||
    haystack.includes("angelwings") ||
    haystack.includes("angel wings")
  ) {
    return YOUTUBE_CHANNEL_VIDEOS[0];
  }

  if (
    haystack.includes("holy-aura") ||
    haystack.includes("holy aura") ||
    haystack.includes("fashion holy") ||
    haystack.includes("holy-collection") ||
    haystack.includes("holy collection")
  ) {
    return YOUTUBE_CHANNEL_VIDEOS[1];
  }

  if (
    haystack.includes("xmas-aura") ||
    haystack.includes("xmas aura") ||
    haystack.includes("aura xmas") ||
    haystack.includes("xmas-collection") ||
    haystack.includes("xmas collection")
  ) {
    return YOUTUBE_CHANNEL_VIDEOS[2];
  }

  if (
    haystack.includes("zodiac-aura") ||
    haystack.includes("zodiac aura") ||
    haystack.includes("aura zodiac") ||
    haystack.includes("zodiac-collection") ||
    haystack.includes("zodiac collection")
  ) {
    return YOUTUBE_CHANNEL_VIDEOS[3];
  }

  return undefined;
}

export function getDefaultMatchedVideoUrl(
  slug?: string | null,
  name?: string | null
): string | undefined {
  return getDefaultMatchedVideo(slug, name)?.url;
}
