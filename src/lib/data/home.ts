import { getBundles } from "@/lib/data/bundles";
import { getCategories, getProducts } from "@/lib/data/products";
import {
  computeStorePolycountSummary,
  getLeaderboardEntries,
  getSiteSettings,
  getTrustedServers,
  resolveHomeStats,
} from "@/lib/data/site-settings";
import { resolveBundleCategorySlug } from "@/lib/product-category";
import {
  Bundle,
  Category,
  LeaderboardEntry,
  PolycountSummary,
  Product,
  SiteSettings,
  TrustedServerItem,
} from "@/types/product";

export type RecommendedItem =
  | {
      kind: "collection";
      id: string;
      bundle: Omit<Bundle, "products">;
      coverUrl: string;
      itemCount: number;
      modelCount: number;
      samplePolycount?: number;
      categorySlug: string;
      categoryName: string;
    }
  | {
      kind: "product";
      id: string;
      product: Product;
    };

export interface HomePageData {
  settings: SiteSettings;
  featuredProduct: Product | null;
  showcaseProducts: Product[];
  latestReleases: Product[];
  recommendedItems: RecommendedItem[];
  totalModelCount: number;
  polycountSummary: PolycountSummary;
  leaderboard: LeaderboardEntry[];
  trustedServers: TrustedServerItem[];
}

function hasModelUrl(product: Product): boolean {
  return Boolean(product.model_url && product.model_url.trim().length > 0);
}

function enrichProductCategory(
  product: Product,
  categoryById: Map<string, Category>,
  fallbackCategory?: Category
): Product {
  if (product.category) return product;
  const resolved =
    (product.category_id ? categoryById.get(product.category_id) : undefined) ??
    fallbackCategory;
  return resolved ? { ...product, category: resolved } : product;
}

function pickBundleFlagshipProduct(
  bundle: Bundle,
  categoryById: Map<string, Category>,
  categoryBySlug: Map<string, Category>,
  categories: Category[]
): Product | null {
  const items = (bundle.products || []).filter(hasModelUrl);
  if (items.length === 0) return null;

  const preferred =
    items.find((p) => p.is_featured) ||
    items.find((p) => /rainbow/i.test(p.slug)) ||
    items.find((p) => /snowman/i.test(p.slug)) ||
    items.find((p) => /aries/i.test(p.slug)) ||
    items.find((p) => /red|gold/i.test(p.slug)) ||
    items[0];

  const fallbackSlug = resolveBundleCategorySlug(bundle, categories);
  const fallbackCategory = categoryBySlug.get(fallbackSlug);
  const enriched = enrichProductCategory(preferred, categoryById, fallbackCategory);

  return {
    ...enriched,
    group_image_url: enriched.group_image_url || bundle.cover_url,
    created_at: enriched.created_at || bundle.created_at,
  };
}

/**
 * Aggregates live homepage storefront data across published products and published collections.
 * Ensures the Hero 3D viewer, Latest Releases, Recommended section, and 3D model counter
 * always surface real `.glb` models even when individual variants are organized inside collections.
 */
export async function getHomePageData(): Promise<HomePageData> {
  const [settings, products, bundles, categories, leaderboard, trustedServers] =
    await Promise.all([
      getSiteSettings(),
      getProducts(),
      getBundles(),
      getCategories(),
      getLeaderboardEntries(),
      getTrustedServers(),
    ]);

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const categoryBySlug = new Map(
    categories.map((c) => [c.slug.toLowerCase().trim(), c])
  );
  const bundleSlugs = new Set(bundles.map((b) => b.slug));

  const standaloneProducts = products
    .filter((p) => !bundleSlugs.has(p.slug))
    .map((p) => enrichProductCategory(p, categoryById));

  // Flagship 3D item from each published collection (sorted newest first, preserving bundle order)
  const bundleFlagships = bundles
    .map((b) => pickBundleFlagshipProduct(b, categoryById, categoryBySlug, categories))
    .filter((p): p is Product => p !== null);

  // 1. Hero 3D Showcase list: always prioritize real products with valid `.glb` model_url
  const showcaseSeen = new Set<string>();
  const showcaseProducts: Product[] = [];

  const standaloneWithModel = [
    ...standaloneProducts.filter((p) => p.is_featured && hasModelUrl(p)),
    ...standaloneProducts.filter((p) => !p.is_featured && hasModelUrl(p)),
  ];

  // Prioritize visually rich 3D meshes (higher polycount) first among collection flagships
  const heroBundleFlagships = [...bundleFlagships].sort(
    (a, b) => (b.polycount || 0) - (a.polycount || 0)
  );

  for (const candidate of [...standaloneWithModel, ...heroBundleFlagships]) {
    if (showcaseSeen.has(candidate.slug)) continue;
    showcaseSeen.add(candidate.slug);
    showcaseProducts.push(candidate);
    if (showcaseProducts.length >= 6) break;
  }

  const featuredProduct =
    showcaseProducts[0] ||
    products.find((p) => p.is_featured && hasModelUrl(p)) ||
    products.find((p) => p.is_featured) ||
    products[0] ||
    null;

  // 2. Latest Releases: standalone published products + collection flagship 3D models
  const sortedStandalone = [...standaloneProducts].sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );

  let latestReleases: Product[];
  if (sortedStandalone.length >= 3) {
    latestReleases = sortedStandalone.slice(0, 3);
  } else {
    const latestSeen = new Set<string>();
    const combined: Product[] = [];
    for (const item of [...sortedStandalone, ...heroBundleFlagships]) {
      if (latestSeen.has(item.slug)) continue;
      latestSeen.add(item.slug);
      combined.push(item);
      if (combined.length >= 4) break;
    }
    latestReleases = combined;
  }

  // 3. Recommended Section: standalone featured products + published collections
  const recommendedItems: RecommendedItem[] = [];
  const standaloneFeatured = standaloneProducts.filter((p) => p.is_featured);

  for (const product of standaloneFeatured) {
    recommendedItems.push({
      kind: "product",
      id: product.id,
      product,
    });
    if (recommendedItems.length >= 4) break;
  }

  if (recommendedItems.length < 4) {
    for (const bundle of bundles) {
      const catSlug = resolveBundleCategorySlug(bundle, categories);
      const catObj = categoryBySlug.get(catSlug);
      const childItems = bundle.products || [];
      const coverUrl =
        bundle.cover_url ||
        childItems[0]?.group_image_url ||
        childItems[0]?.thumbnail_url ||
        "/images/placeholders/cap.svg";
      const { products: _omitProducts, ...bundleMeta } = bundle;
      recommendedItems.push({
        kind: "collection",
        id: `bundle-${bundle.id}`,
        bundle: bundleMeta,
        coverUrl,
        itemCount: childItems.length,
        modelCount: childItems.filter(hasModelUrl).length,
        samplePolycount: childItems.find((p) => p.polycount)?.polycount,
        categorySlug: catSlug,
        categoryName: catObj?.name || (catSlug === "aura" ? "Aura" : "Fashion"),
      });
      if (recommendedItems.length >= 4) break;
    }
  }

  // 4. Accurate 3D model count & store-wide Polycount summary
  const uniqueModelIds = new Set<string>();
  const uniqueProductsById = new Map<string, Product>();
  for (const p of products) {
    uniqueProductsById.set(p.id, p);
    if (hasModelUrl(p)) uniqueModelIds.add(p.id);
  }
  for (const b of bundles) {
    for (const p of b.products || []) {
      uniqueProductsById.set(p.id, p);
      if (hasModelUrl(p)) uniqueModelIds.add(p.id);
    }
  }
  const totalModelCount =
    uniqueModelIds.size > 0
      ? uniqueModelIds.size
      : Math.max(standaloneProducts.length, bundles.length, products.length);

  const polycountSummary = computeStorePolycountSummary(Array.from(uniqueProductsById.values()));

  const homeSettings: SiteSettings = {
    ...settings,
    stats: resolveHomeStats(settings.stats, totalModelCount, {
      polycountSummary,
      trustedServerCount: trustedServers.length,
    }),
  };

  return {
    settings: homeSettings,
    featuredProduct,
    showcaseProducts,
    latestReleases,
    recommendedItems,
    totalModelCount,
    polycountSummary,
    leaderboard,
    trustedServers,
  };
}
