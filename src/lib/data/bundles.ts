import { mockBundles } from "@/data/mock";
import {
  getBundlePriceModesMap,
  getProductPriceModesMap,
  getProductVideosMap,
} from "@/lib/data/site-settings";
import { getDefaultMatchedVideoUrl } from "@/lib/youtube";
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
  createServerSupabaseClient,
  getAdminSession,
} from "@/lib/supabase/server";
import { Bundle, ItemType, PedGender, PriceMode, Product } from "@/types/product";

interface RawBundleItemProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category_id: string | null;
  ped_gender: string;
  item_type: string;
  polycount?: number | null;
  texture_count?: number | null;
  price: number | null;
  badge?: string | null;
  model_url?: string | null;
  thumbnail_url: string | null;
  group_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at?: string | null;
}

interface RawBundleRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cover_url: string | null;
  price: number | null;
  is_published: boolean;
  created_at: string | null;
  bundle_items?: { products?: RawBundleItemProduct | RawBundleItemProduct[] | null }[] | null;
}

const BUNDLE_SELECT = `
  id, slug, name, description, cover_url, price, is_published, created_at,
  bundle_items (
    products (
      id, slug, name, description, category_id, ped_gender, item_type,
      polycount, texture_count, price, badge, model_url, thumbnail_url,
      group_image_url, is_featured, is_published, created_at
    )
  )
`;

function mapBundleRow(
  row: RawBundleRow,
  productVideosMap: Record<string, string> = {},
  bundlePriceModesMap: Record<string, PriceMode> = {},
  productPriceModesMap: Record<string, PriceMode> = {}
): Bundle {
  const products: Product[] = [];
  for (const item of row.bundle_items || []) {
    const rawP = Array.isArray(item.products) ? item.products[0] : item.products;
    if (!rawP) continue;
    const hasOverride = Object.prototype.hasOwnProperty.call(productVideosMap, rawP.slug);
    const videoUrl = hasOverride
      ? productVideosMap[rawP.slug]?.trim() || undefined
      : getDefaultMatchedVideoUrl(rawP.slug, rawP.name);

    products.push({
      id: rawP.id,
      slug: rawP.slug,
      name: rawP.name,
      description: rawP.description || "",
      category_id: rawP.category_id || "",
      ped_gender: (rawP.ped_gender as PedGender) || "both",
      item_type: (rawP.item_type as ItemType) || "prop",
      polycount: rawP.polycount ?? undefined,
      texture_count: rawP.texture_count ?? undefined,
      price: rawP.price !== null && rawP.price !== undefined ? Number(rawP.price) : undefined,
      price_mode: productPriceModesMap[rawP.slug],
      badge: rawP.badge || undefined,
      model_url: rawP.model_url || undefined,
      video_url: videoUrl,
      thumbnail_url: rawP.thumbnail_url || "/images/placeholders/cap.svg",
      group_image_url: rawP.group_image_url || undefined,
      is_featured: Boolean(rawP.is_featured),
      is_published: Boolean(rawP.is_published),
      created_at: rawP.created_at || undefined,
    });
  }

  products.sort((a, b) => a.name.localeCompare(b.name));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || "",
    cover_url: row.cover_url || undefined,
    price: row.price !== null && row.price !== undefined ? Number(row.price) : undefined,
    price_mode: bundlePriceModesMap[row.slug],
    is_published: Boolean(row.is_published),
    created_at: row.created_at || undefined,
    products,
  };
}

/**
 * Returns all PUBLISHED bundles along with their child items.
 * Uses server-only admin client strictly filtered by `bundles.is_published = true`
 * so child items belonging to a published collection stay visible inside that collection
 * even if the admin keeps individual variants unpublished on the main catalog grid.
 */
export async function getBundles(): Promise<Bundle[]> {
  const supabase = createAdminSupabaseClient() ?? createPublicSupabaseClient();
  if (!supabase) {
    return mockBundles.filter((b) => b.is_published);
  }

  try {
    const [{ data, error }, productVideosMap, bundlePriceModesMap, productPriceModesMap] =
      await Promise.all([
        supabase
          .from("bundles")
          .select(BUNDLE_SELECT)
          .eq("is_published", true)
          .order("created_at", { ascending: false }),
        getProductVideosMap(),
        getBundlePriceModesMap(),
        getProductPriceModesMap(),
      ]);

    if (error || !data) {
      return mockBundles.filter((b) => b.is_published);
    }

    return (data as unknown as RawBundleRow[]).map((row) =>
      mapBundleRow(row, productVideosMap, bundlePriceModesMap, productPriceModesMap)
    );
  } catch {
    return mockBundles.filter((b) => b.is_published);
  }
}

export async function getBundleBySlug(slug: string): Promise<Bundle | null> {
  const supabase = createAdminSupabaseClient() ?? createPublicSupabaseClient();
  if (!supabase) {
    return mockBundles.find((b) => b.is_published && b.slug === slug) || null;
  }

  try {
    const [{ data, error }, productVideosMap, bundlePriceModesMap, productPriceModesMap] =
      await Promise.all([
        supabase
          .from("bundles")
          .select(BUNDLE_SELECT)
          .eq("slug", slug)
          .eq("is_published", true)
          .maybeSingle(),
        getProductVideosMap(),
        getBundlePriceModesMap(),
        getProductPriceModesMap(),
      ]);

    if (error) {
      return mockBundles.find((b) => b.is_published && b.slug === slug) || null;
    }

    return data
      ? mapBundleRow(
          data as unknown as RawBundleRow,
          productVideosMap,
          bundlePriceModesMap,
          productPriceModesMap
        )
      : null;
  } catch {
    return mockBundles.find((b) => b.is_published && b.slug === slug) || null;
  }
}

export async function getAllBundlesAdmin(): Promise<Bundle[]> {
  const session = await getAdminSession();
  const supabase = session?.supabase ?? createServerSupabaseClient();
  if (!supabase) return mockBundles;

  const [{ data, error }, productVideosMap, bundlePriceModesMap, productPriceModesMap] =
    await Promise.all([
      supabase
        .from("bundles")
        .select(BUNDLE_SELECT)
        .order("created_at", { ascending: false }),
      getProductVideosMap(),
      getBundlePriceModesMap(),
      getProductPriceModesMap(),
    ]);

  if (error || !data) return [];
  return (data as unknown as RawBundleRow[]).map((row) =>
    mapBundleRow(row, productVideosMap, bundlePriceModesMap, productPriceModesMap)
  );
}
