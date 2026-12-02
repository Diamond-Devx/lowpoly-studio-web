import type { Product } from "@/types/product";

export type CatalogCategorySlug = "fashion" | "models";

export const CATALOG_CATEGORIES: { slug: CatalogCategorySlug; label: string }[] = [
  { slug: "fashion", label: "Fashion" },
  { slug: "models", label: "Models" },
];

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
]);

const LEGACY_MODELS_SLUGS = new Set([
  "models",
  "model",
  "props",
  "prop",
  "3d-models",
  "assets",
  "asset",
]);

export function resolveCatalogCategory(product: Pick<Product, "category">): CatalogCategorySlug | null {
  const slug = product.category?.slug?.toLowerCase().trim() ?? "";
  const name = product.category?.name?.toLowerCase().trim() ?? "";

  if (LEGACY_FASHION_SLUGS.has(slug) || name === "fashion") return "fashion";
  if (
    LEGACY_MODELS_SLUGS.has(slug) ||
    name === "models" ||
    name === "model" ||
    name === "assets" ||
    name === "asset"
  ) {
    return "models";
  }
  return null;
}

/**
 * Fashion / wearable clothing & accessory categories support character ped gender (Male / Female / Unisex).
 * General 3D Assets / Models / Props do not display gender badges on the storefront (IMP-001).
 */
export function isFashionProduct(product: Pick<Product, "category">): boolean {
  return resolveCatalogCategory(product) === "fashion";
}

export function shouldShowPedGender(product: Pick<Product, "category">): boolean {
  return isFashionProduct(product);
}

// ES5-safe meaningful letter/digit matcher (Latin, digits, Thai base letters/digits, Cyrillic)
const MEANINGFUL_CHAR_REGEX = /[a-z0-9\u00C0-\u024F\u0400-\u04FF\u0E01-\u0E2E\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E50-\u0E59]/gi;

function countMeaningfulChars(value: string): number {
  return (value.match(MEANINGFUL_CHAR_REGEX) ?? []).length;
}

export interface ProductSearchHelpers {
  translateCategory: (slug?: string, fallbackName?: string) => string;
  translateProductDescription: (slug: string, fallbackDescription: string) => string;
}

/**
 * Smart catalog search (BUG-001):
 * - Rejects punctuation/symbol-only queries (e.g. "-", "@#$%") so hyphens inside descriptions don't cause false positives.
 * - Always matches product name, category, and tags.
 * - Matches product description only when the search token has >= 2 meaningful letter/digit characters
 *   (e.g. "เป็ด", "เอเลี่ยน" match cleanly, while single-character fragments like "ก" do not falsely match descriptions).
 */
export function matchesProductSearch(
  product: Product,
  rawQuery: string,
  helpers: ProductSearchHelpers
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  // Queries containing only punctuation/symbols should never match prose descriptions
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
    resolveCatalogCategory(product) ?? "",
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
    // Avoid noisy 1-character substring matches inside long descriptions (e.g. "ก")
    if (meaningfulLen >= 2 && descriptionHaystack.includes(token)) {
      return true;
    }
    return false;
  });
}
