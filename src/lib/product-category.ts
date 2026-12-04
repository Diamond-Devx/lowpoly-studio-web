import type { Bundle, Category, Product } from "@/types/product";

export type CatalogCategorySlug = "fashion" | "aura";

export const DEFAULT_CATALOG_CATEGORIES: { slug: CatalogCategorySlug; label: string }[] = [
  { slug: "fashion", label: "Fashion" },
  { slug: "aura", label: "Aura" },
];

// Keep backward-compatible alias
export const CATALOG_CATEGORIES = DEFAULT_CATALOG_CATEGORIES;

const LEGACY_FASHION_SLUGS = new Set([
  "fashion",
  "necklaces",
  "masks",
  "glasses",
  "hats",
  "bags",
  "watches",
  "clothing",
  "clothes",
  "accessories",
  "wings",
]);

const LEGACY_AURA_SLUGS = new Set([
  "aura",
  "auras",
  "effects",
  "fx",
  "particle",
  "particles",
  "orbit",
  "zodiac",
  "xmas",
]);

/**
 * Resolves a product's storefront category slug dynamically from its database category,
 * with clean fallback heuristics for Fashion vs Aura collections.
 */
export function resolveProductCategorySlug(
  product: Pick<Product, "category" | "slug" | "name">
): string {
  const dbSlug = product.category?.slug?.toLowerCase().trim() ?? "";
  const dbName = product.category?.name?.toLowerCase().trim() ?? "";

  if (dbSlug && !LEGACY_FASHION_SLUGS.has(dbSlug) && !LEGACY_AURA_SLUGS.has(dbSlug)) {
    // Preserve custom admin-added categories dynamically!
    if (dbSlug !== "models" && dbSlug !== "props") {
      return dbSlug;
    }
  }

  if (LEGACY_AURA_SLUGS.has(dbSlug) || dbName === "aura") return "aura";
  if (dbSlug === "fashion" || dbName === "fashion") return "fashion";

  // Heuristic fallback for Aura vs Fashion naming conventions (A_ = Aura, F_ = Fashion)
  const hay = `${product.slug || ""} ${product.name || ""}`.toLowerCase();
  if (
    hay.includes("xmas-aura") ||
    hay.includes("xmas aura") ||
    hay.includes("zodiac-aura") ||
    hay.includes("zodiac aura")
  ) {
    return "aura";
  }

  if (LEGACY_FASHION_SLUGS.has(dbSlug)) return "fashion";
  return dbSlug || "fashion";
}

export function resolveCatalogCategory(
  product: Pick<Product, "category" | "slug" | "name">
): string {
  return resolveProductCategorySlug(product);
}

/**
 * Resolves a Collection/Bundle's category slug by inspecting its child items' DB categories first,
 * falling back to slug/name conventions (Xmas Aura & Zodiac Aura -> aura, Angel Wings & Holy -> fashion).
 */
export function resolveBundleCategorySlug(
  bundle: Pick<Bundle, "slug" | "name" | "description" | "products">,
  categories: Category[] = []
): string {
  const catById = new Map(categories.map((c) => [c.id, c.slug.toLowerCase().trim()]));

  const childItems = bundle.products || [];
  if (childItems.length > 0) {
    const counts = new Map<string, number>();
    for (const item of childItems) {
      const s = item.category_id ? catById.get(item.category_id) : undefined;
      if (s) {
        counts.set(s, (counts.get(s) || 0) + 1);
      }
    }
    let bestSlug = "";
    let bestCount = 0;
    for (const [slug, count] of Array.from(counts.entries())) {
      if (count > bestCount) {
        bestCount = count;
        bestSlug = slug;
      }
    }
    if (bestSlug) return bestSlug;
  }

  const hay = `${bundle.slug} ${bundle.name}`.toLowerCase();
  if (
    hay.includes("xmas-aura") ||
    hay.includes("xmas aura") ||
    hay.includes("zodiac-aura") ||
    hay.includes("zodiac aura")
  ) {
    return "aura";
  }
  return "fashion";
}

export function isFashionProduct(product: Pick<Product, "category" | "slug" | "name">): boolean {
  const slug = resolveProductCategorySlug(product);
  return slug === "fashion" || slug === "aura";
}

export function shouldShowPedGender(product: Pick<Product, "category" | "slug" | "name">): boolean {
  return isFashionProduct(product);
}

const MEANINGFUL_CHAR_REGEX =
  /[a-z0-9\u00C0-\u024F\u0400-\u04FF\u0E01-\u0E2E\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E50-\u0E59]/gi;

function countMeaningfulChars(value: string): number {
  return (value.match(MEANINGFUL_CHAR_REGEX) ?? []).length;
}

export interface ProductSearchHelpers {
  translateCategory: (slug?: string, fallbackName?: string) => string;
  translateProductDescription: (slug: string, fallbackDescription: string) => string;
}

export function matchesProductSearch(
  product: Product,
  rawQuery: string,
  helpers: ProductSearchHelpers
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  if (countMeaningfulChars(q) === 0) {
    return false;
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const productNameLower = product.name.toLowerCase();
  const primaryHaystack = [
    product.name,
    product.category?.name ?? "",
    helpers.translateCategory(product.category?.slug, product.category?.name),
    resolveProductCategorySlug(product),
    ...(product.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  const descriptionHaystack = [
    product.description,
    helpers.translateProductDescription(product.slug, product.description),
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => {
    const meaningfulLen = countMeaningfulChars(token);
    if (meaningfulLen === 0) {
      return productNameLower.includes(token);
    }
    if (primaryHaystack.includes(token)) {
      return true;
    }
    if (meaningfulLen >= 2 && descriptionHaystack.includes(token)) {
      return true;
    }
    return false;
  });
}
