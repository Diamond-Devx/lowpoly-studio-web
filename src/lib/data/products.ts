import { mockCategories, mockProducts } from "@/data/mock";
import { getProductPriceModesMap, getProductVideosMap } from "@/lib/data/site-settings";
import { getDefaultMatchedVideoUrl } from "@/lib/youtube";
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
  createServerSupabaseClient,
  getAdminSession,
} from "@/lib/supabase/server";
import {
  Category,
  ItemType,
  PedGender,
  PriceMode,
  Product,
  ProductImage,
  ProductImageKind,
} from "@/types/product";

interface RawCategoryRow {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

interface RawImageRow {
  id: string;
  product_id: string;
  url: string;
  kind?: string | null;
  label?: string | null;
  sort_order: number;
}

interface RawTagJoin {
  tags?: { name: string } | { name: string }[] | null;
}

interface RawProductRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category_id: string | null;
  ped_gender: string;
  item_type: string;
  polycount: number | null;
  texture_count: number | null;
  price: number | null;
  badge: string | null;
  model_url: string | null;
  thumbnail_url: string | null;
  group_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string | null;
  categories?: RawCategoryRow | RawCategoryRow[] | null;
  product_images?: RawImageRow[] | null;
  product_tags?: RawTagJoin[] | null;
}

const PRODUCT_SELECT = `
  id, slug, name, description, category_id, ped_gender, item_type,
  polycount, texture_count, price, badge, model_url, thumbnail_url,
  group_image_url, is_featured, is_published, created_at,
  categories ( id, name, slug, sort_order ),
  product_images ( id, product_id, url, kind, label, sort_order ),
  product_tags ( tags ( name ) )
`;

function resolveProductVideoUrl(
  slug: string,
  name: string,
  productVideosMap: Record<string, string>
): string | undefined {
  if (Object.prototype.hasOwnProperty.call(productVideosMap, slug)) {
    const customUrl = productVideosMap[slug]?.trim();
    return customUrl ? customUrl : undefined;
  }
  return getDefaultMatchedVideoUrl(slug, name);
}

function mapProductRow(
  row: RawProductRow,
  productVideosMap: Record<string, string> = {},
  priceModesMap: Record<string, PriceMode> = {}
): Product {
  const catObj = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const images: ProductImage[] = (row.product_images || [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      product_id: img.product_id,
      url: img.url,
      sort_order: img.sort_order,
      kind: (img.kind as ProductImageKind) || "gallery",
      label: img.label || undefined,
    }));

  const tags: string[] = [];
  for (const pt of row.product_tags || []) {
    if (!pt.tags) continue;
    if (Array.isArray(pt.tags)) {
      for (const t of pt.tags) if (t?.name) tags.push(t.name);
    } else if (pt.tags.name) {
      tags.push(pt.tags.name);
    }
  }

  const parsedPrice = row.price !== null && row.price !== undefined ? Number(row.price) : undefined;
  const priceMode = priceModesMap[row.slug];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || "",
    category_id: row.category_id || "",
    category: catObj
      ? {
          id: catObj.id,
          name: catObj.name,
          slug: catObj.slug,
          sort_order: catObj.sort_order,
        }
      : undefined,
    ped_gender: (row.ped_gender as PedGender) || "both",
    item_type: (row.item_type as ItemType) || "prop",
    polycount: row.polycount ?? undefined,
    texture_count: row.texture_count ?? undefined,
    price: parsedPrice,
    price_mode: priceMode,
    badge: row.badge || undefined,
    model_url: row.model_url || undefined,
    video_url: resolveProductVideoUrl(row.slug, row.name, productVideosMap),
    thumbnail_url: row.thumbnail_url || "/images/placeholders/cap.svg",
    group_image_url: row.group_image_url || undefined,
    images: images.length > 0 ? images : undefined,
    tags: tags.length > 0 ? tags : undefined,
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    created_at: row.created_at || undefined,
  };
}

export async function getProducts(): Promise<Product[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return mockProducts.filter((p) => p.is_published);
  }

  try {
    const [{ data, error }, productVideosMap, priceModesMap] = await Promise.all([
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
      getProductVideosMap(),
      getProductPriceModesMap(),
    ]);

    if (error || !data) {
      return mockProducts.filter((p) => p.is_published);
    }

    return (data as unknown as RawProductRow[]).map((row) =>
      mapProductRow(row, productVideosMap, priceModesMap)
    );
  } catch {
    return mockProducts.filter((p) => p.is_published);
  }
}

export async function getFeaturedProduct(): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.is_featured) || products[0] || null;
}

export async function getLatestReleases(limit: number = 3): Promise<Product[]> {
  const products = await getProducts();
  return [...products]
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, limit);
}

export async function getRecommendedProducts(limit: number = 3): Promise<Product[]> {
  const products = await getProducts();
  return products.filter((p) => p.is_featured).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return mockProducts.find((p) => p.is_published && p.slug === slug) || null;
  }

  try {
    const [{ data, error }, productVideosMap, priceModesMap] = await Promise.all([
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle(),
      getProductVideosMap(),
      getProductPriceModesMap(),
    ]);

    if (error) {
      return mockProducts.find((p) => p.is_published && p.slug === slug) || null;
    }

    if (data) {
      return mapProductRow(data as unknown as RawProductRow, productVideosMap, priceModesMap);
    }

    // Fallback: allow viewing an individual item if it belongs to a PUBLISHED bundle
    // (so admins can hide variant duplicates from /products while keeping them clickable inside /collections/[slug])
    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      const { data: bundleMemberRow } = await adminClient
        .from("products")
        .select(`${PRODUCT_SELECT}, bundle_items ( bundles ( is_published ) )`)
        .eq("slug", slug)
        .maybeSingle();

      if (bundleMemberRow) {
        const rawJoined = bundleMemberRow as unknown as RawProductRow & {
          bundle_items?: { bundles?: { is_published?: boolean } | { is_published?: boolean }[] | null }[] | null;
        };
        const inPublishedBundle = (rawJoined.bundle_items || []).some((bi) => {
          const b = Array.isArray(bi.bundles) ? bi.bundles[0] : bi.bundles;
          return Boolean(b?.is_published);
        });
        if (inPublishedBundle) {
          return mapProductRow(rawJoined, productVideosMap, priceModesMap);
        }
      }
    }

    return null;
  } catch {
    return mockProducts.find((p) => p.is_published && p.slug === slug) || null;
  }
}

export async function getRelatedProducts(
  currentSlug: string,
  categoryId?: string,
  limit: number = 3
): Promise<Product[]> {
  const products = await getProducts();
  const others = products.filter((p) => p.slug !== currentSlug);
  const sameCategory = categoryId ? others.filter((p) => p.category_id === categoryId) : [];
  const rest = others.filter((p) => !sameCategory.some((s) => s.id === p.id));
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [...mockCategories].sort((a, b) => a.sort_order - b.sort_order);
  }

  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, sort_order")
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return [...mockCategories].sort((a, b) => a.sort_order - b.sort_order);
    }

    return data as Category[];
  } catch {
    return [...mockCategories].sort((a, b) => a.sort_order - b.sort_order);
  }
}

/**
 * Admin-only query (reads both published and draft products via authenticated admin client).
 */
export async function getAllProductsAdmin(): Promise<Product[]> {
  const session = await getAdminSession();
  const supabase = session?.supabase ?? createServerSupabaseClient();
  if (!supabase) return mockProducts;

  const [{ data, error }, productVideosMap, priceModesMap] = await Promise.all([
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .order("created_at", { ascending: false }),
    getProductVideosMap(),
    getProductPriceModesMap(),
  ]);

  if (error || !data) return [];
  return (data as unknown as RawProductRow[]).map((row) =>
    mapProductRow(row, productVideosMap, priceModesMap)
  );
}

export async function getAllCategoriesAdmin(): Promise<Category[]> {
  const session = await getAdminSession();
  const supabase = session?.supabase ?? createServerSupabaseClient();
  if (!supabase) return [...mockCategories].sort((a, b) => a.sort_order - b.sort_order);

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, sort_order")
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return data as Category[];
}
