"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import {
  Search,
  X,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  ChevronDown,
  Layers,
  Youtube,
  ArrowRight,
  Disc as DiscordIcon,
  ExternalLink,
  Eye,
  Pencil,
  FolderTree,
} from "lucide-react";
import { Bundle, Category, Product } from "@/types/product";
import { ProductCard } from "@/components/products/ProductCard";
import { Watermark } from "@/components/ui/Watermark";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useAuth } from "@/context/AuthContext";
import {
  DEFAULT_CATALOG_CATEGORIES,
  matchesProductSearch,
  resolveBundleCategorySlug,
  resolveProductCategorySlug,
} from "@/lib/product-category";
import { getDefaultMatchedVideo } from "@/lib/youtube";

const ProductQuickViewModal = dynamic(
  () =>
    import("@/components/products/ProductQuickViewModal").then(
      (mod) => mod.ProductQuickViewModal
    ),
  { ssr: false }
);

type SortOption = "newest" | "name" | "price-asc" | "price-desc";

type CatalogEntry =
  | {
      kind: "product";
      id: string;
      slug: string;
      name: string;
      price?: number;
      created_at?: string;
      categorySlug: string;
      product: Product;
    }
  | {
      kind: "collection";
      id: string;
      slug: string;
      name: string;
      price?: number;
      created_at?: string;
      categorySlug: string;
      bundle: Bundle;
    };

interface ProductCatalogClientProps {
  products: Product[];
  categories: Category[];
  bundles?: Bundle[];
  initialCategory?: string;
  initialQuery?: string;
}

export function ProductCatalogClient({
  products,
  categories,
  bundles = [],
  initialCategory = "all",
  initialQuery = "",
}: ProductCatalogClientProps) {
  const prefersReducedMotion = useReducedMotion();
  const { openDiscordModal } = useDiscordModal();
  const { editMode } = useAuth();
  const {
    t,
    formatPriceLocalized,
    translateCategory,
    translateProductDescription,
    translateBundleDescription,
  } = useLanguage();

  // Dynamic category tabs driven directly by Admin Categories (Supabase), defaulting to Fashion & Aura
  const activeCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return [...categories]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((c) => ({ slug: c.slug.toLowerCase().trim(), label: c.name }));
    }
    return DEFAULT_CATALOG_CATEGORIES.map((c) => ({ slug: c.slug, label: c.label }));
  }, [categories]);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const normalized = initialCategory.toLowerCase().trim();
    return normalized || "all";
  });
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);

  const sortOptions: { id: SortOption; label: string }[] = [
    { id: "newest", label: t.catalog.sortNewest },
    { id: "name", label: t.catalog.sortName },
    { id: "price-asc", label: t.catalog.sortPriceAsc },
    { id: "price-desc", label: t.catalog.sortPriceDesc },
  ];

  // Combine published collections + standalone published products (deduplicating matching slugs)
  const allEntries = useMemo<CatalogEntry[]>(() => {
    const bundleSlugs = new Set(bundles.map((b) => b.slug));
    const collectionEntries: CatalogEntry[] = bundles.map((bundle) => ({
      kind: "collection",
      id: `bundle-${bundle.id}`,
      slug: bundle.slug,
      name: bundle.name,
      price: bundle.price,
      created_at: bundle.created_at,
      categorySlug: resolveBundleCategorySlug(bundle, categories),
      bundle,
    }));
    const productEntries: CatalogEntry[] = products
      .filter((p) => !bundleSlugs.has(p.slug))
      .map((product) => ({
        kind: "product",
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        created_at: product.created_at,
        categorySlug: resolveProductCategorySlug(product),
        product,
      }));
    return [...collectionEntries, ...productEntries];
  }, [bundles, products, categories]);

  const handleOpenProduct = (product: Product) => {
    setModalLoaded(true);
    setActiveSlug(product.slug);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category")?.toLowerCase().trim();
    const q = params.get("q");
    if (cat && activeCategories.some((c) => c.slug === cat)) {
      setSelectedCategory(cat);
    }
    if (q) {
      setSearchQuery(q);
    }
  }, [activeCategories]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = allEntries.filter((entry) => {
      if (selectedCategory !== "all" && entry.categorySlug !== selectedCategory) {
        return false;
      }

      if (entry.kind === "collection") {
        if (q) {
          const childNames = (entry.bundle.products || []).map((p) => p.name).join(" ");
          const localizedDesc = translateBundleDescription(entry.bundle.slug, entry.bundle.description);
          const haystack = `${entry.bundle.name} ${entry.bundle.slug} ${entry.bundle.description} ${localizedDesc} ${childNames} ${entry.categorySlug} collection คอลเลกชัน`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      }

      if (
        !matchesProductSearch(entry.product, searchQuery, {
          translateCategory,
          translateProductDescription,
        })
      ) {
        return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price-asc":
          return (a.price ?? 0) - (b.price ?? 0);
        case "price-desc":
          return (b.price ?? 0) - (a.price ?? 0);
        case "newest":
        default:
          return (
            new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
          );
      }
    });
  }, [
    allEntries,
    searchQuery,
    selectedCategory,
    sortBy,
    translateCategory,
    translateProductDescription,
    translateBundleDescription,
  ]);

  const filteredStandaloneProducts = useMemo(
    () =>
      filteredEntries
        .filter((e): e is Extract<CatalogEntry, { kind: "product" }> => e.kind === "product")
        .map((e) => e.product),
    [filteredEntries]
  );

  const hasActiveFilters = searchQuery.trim() !== "" || selectedCategory !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("newest");
  };

  return (
    <LayoutGroup id="catalog-products">
      <div className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Background Glow */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[880px] h-[480px] ambient-glow-soft pointer-events-none -z-10" />

        {/* Page Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-accent text-xs font-semibold uppercase tracking-widest mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.catalog.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text">
              {t.catalog.titlePrefix}{" "}
              <span className="text-accent">{t.catalog.titleAccent}</span>
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-text-muted max-w-2xl">
              {t.catalog.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {editMode && (
              <>
                <Link
                  href="/admin/categories"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-2 hover:bg-surface border border-accent/40 text-xs font-semibold text-accent transition-colors"
                >
                  <FolderTree className="w-3.5 h-3.5" />
                  <span>จัดการหมวดหมู่</span>
                </Link>
                <Link
                  href="/admin/bundles"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-accent hover:bg-accent-hover text-xs font-semibold text-white shadow-glow transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>จัดการคอลเลกชัน</span>
                </Link>
              </>
            )}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-2/80 border border-border text-xs text-text-muted">
              <span>{t.catalog.showingPrefix}</span>
              <span className="font-bold text-accent font-mono">{filteredEntries.length}</span>
              <span>
                {t.catalog.showingOf} {allEntries.length} {t.catalog.showingUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Search & Sort Bar + Dynamic Category Chips (All / Fashion / Aura + Admin custom categories) */}
        <div className="glass-card rounded-card-lg p-4 sm:p-5 mb-8 flex flex-col gap-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
            {/* Search Box */}
            <div className="lg:col-span-8 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                aria-label={t.catalog.searchAria}
                className="w-full h-11 bg-surface-2 border border-border rounded-xl pl-10 pr-9 text-sm text-text placeholder:text-text-muted/70 focus:outline-none focus:border-accent/70 hover:border-accent/35 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t.catalog.clearSearchAria}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort Select */}
            <div className="lg:col-span-4 relative flex items-center">
              <ArrowUpDown className="w-4 h-4 absolute left-3.5 text-text-muted pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label={t.catalog.sortAria}
                className="w-full h-11 appearance-none bg-surface-2 border border-border rounded-xl pl-10 pr-10 text-sm text-text focus:outline-none focus:border-accent/70 hover:border-accent/35 transition-colors cursor-pointer"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-surface text-text">
                    {t.catalog.sortPrefix} {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>

          {/* Category Chips: All | Fashion | Aura (+ any Admin-configured categories) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap border",
                selectedCategory === "all"
                  ? "text-white border-accent/60"
                  : "text-text-muted hover:text-text bg-surface-2 border-border hover:border-accent/35"
              )}
            >
              {selectedCategory === "all" && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : "catalog-category-pill"}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-accent shadow-glow"
                />
              )}
              <span className="relative z-10">
                {t.catalog.allCategories} ({allEntries.length})
              </span>
            </button>

            {activeCategories.map((cat) => {
              const active = selectedCategory === cat.slug;
              const count = allEntries.filter((entry) => entry.categorySlug === cat.slug).length;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={cn(
                    "relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap border",
                    active
                      ? "text-white border-accent/60"
                      : "text-text-muted hover:text-text bg-surface-2 border-border hover:border-accent/35"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : "catalog-category-pill"}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-accent shadow-glow"
                    />
                  )}
                  <span className="relative z-10">
                    {translateCategory(cat.slug, cat.label)}{" "}
                    <span className="opacity-70">({count})</span>
                  </span>
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-text-muted hover:text-accent transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.catalog.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        {/* Large Collection-Style 2-Column Showcase Grid */}
        {filteredEntries.length > 0 ? (
          <motion.div
            layout={!prefersReducedMotion}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredEntries.map((entry) => {
                if (entry.kind === "product") {
                  return (
                    <ProductCard
                      key={entry.id}
                      product={entry.product}
                      layoutPrefix="catalog"
                      onSelect={handleOpenProduct}
                      large
                    />
                  );
                }

                const { bundle } = entry;
                const items = bundle.products || [];
                const individualSum = items.reduce((sum, p) => sum + (p.price || 0), 0);
                const savings =
                  bundle.price && individualSum > bundle.price ? individualSum - bundle.price : 0;
                const coverSrc =
                  bundle.cover_url ||
                  items[0]?.group_image_url ||
                  items[0]?.thumbnail_url ||
                  "/images/placeholders/cap.svg";
                const matchedVideo = getDefaultMatchedVideo(bundle.slug, bundle.name);
                const detailHref = `/collections/${bundle.slug}`;

                return (
                  <motion.article
                    key={entry.id}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.32, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                    className="group relative rounded-card-lg bg-surface/80 border border-border hover:border-accent/50 hover:shadow-glow transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {editMode && (
                      <Link
                        href="/admin/bundles"
                        className="absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-glow border border-white/20 transition-transform hover:scale-105"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>แก้ไขชุดนี้</span>
                      </Link>
                    )}

                    {/* Large 16:9 Widescreen Cover -> Click to enter Collection Detail */}
                    <Link
                      href={detailHref}
                      className="relative aspect-[16/9] w-full bg-surface-2/70 overflow-hidden flex items-center justify-center p-5 select-none [-webkit-touch-callout:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      onContextMenu={(e) => e.preventDefault()}
                    >
                      <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />
                      <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none pointer-events-none">
                        <Image
                          src={coverSrc}
                          alt={bundle.name}
                          fill
                          draggable={false}
                          className="object-contain"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                      </div>

                      {/* Top-left item count badge */}
                      <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-xs font-medium text-text">
                        <Layers className="w-3.5 h-3.5 text-accent" />
                        <span>
                          {items.length} {t.collections.itemsInBundle}
                        </span>
                      </div>

                      {/* Top-right category / savings / view cue */}
                      {!editMode && (
                        savings > 0 ? (
                          <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-accent text-white text-xs font-bold shadow-glow">
                            {t.collections.savePrefix} {formatPriceLocalized(savings)}
                          </div>
                        ) : (
                          <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-xs font-medium text-text-muted group-hover:text-accent group-hover:border-accent/40 transition-colors">
                            <Eye className="w-3.5 h-3.5 text-accent" />
                            <span>{t.collections.viewInsideItems}</span>
                          </div>
                        )
                      )}

                      <Watermark overlayOnly />
                    </Link>

                    {/* Large Easy-to-Read Info & Actions */}
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/25 text-[11px] font-semibold text-accent uppercase tracking-wider">
                            {translateCategory(entry.categorySlug, entry.categorySlug)}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-[11px] font-medium text-text-muted uppercase tracking-wider">
                            {t.collections.collectionBadge}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-4">
                          <Link
                            href={detailHref}
                            className="text-xl sm:text-2xl font-extrabold text-text tracking-tight group-hover:text-accent transition-colors leading-snug"
                          >
                            {bundle.name}
                          </Link>
                          <div className="text-right shrink-0">
                            {savings > 0 && (
                              <span className="block text-xs text-text-muted line-through">
                                {formatPriceLocalized(individualSum)}
                              </span>
                            )}
                            <span className="text-xl sm:text-2xl font-extrabold text-accent">
                              {bundle.price !== undefined
                                ? formatPriceLocalized(bundle.price)
                                : t.product.inquirePrice}
                            </span>
                          </div>
                        </div>

                        <p className="mt-3 text-sm text-text-muted leading-relaxed line-clamp-3">
                          {translateBundleDescription(bundle.slug, bundle.description)}
                        </p>
                      </div>

                      {/* Clean Action Bar */}
                      <div className="pt-4 border-t border-border flex flex-col gap-2.5">
                        <Link
                          href={detailHref}
                          className="w-full h-11 rounded-full bg-accent hover:bg-accent-hover text-white text-sm font-semibold shadow-glow flex items-center justify-center gap-2 transition-colors"
                        >
                          <Layers className="w-4 h-4" />
                          <span>
                            {t.collections.viewDetailsAndItems}
                            {items.length > 0
                              ? ` (${items.length} ${t.collections.itemsUnitShort})`
                              : ""}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              openDiscordModal({
                                name: `[Bundle] ${bundle.name}`,
                                slug: bundle.slug,
                                price: bundle.price,
                                urlPath: detailHref,
                              })
                            }
                            className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text hover:text-accent flex items-center justify-center gap-2 transition-colors"
                          >
                            <DiscordIcon className="w-4 h-4 text-accent" />
                            <span>{t.collections.orderDiscordShort}</span>
                          </button>

                          {matchedVideo ? (
                            <a
                              href={matchedVideo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-10 px-4 rounded-full bg-surface-2 hover:bg-red-500/15 border border-border hover:border-red-500/45 text-xs font-semibold text-text hover:text-red-300 flex items-center justify-center gap-2 transition-colors"
                            >
                              <Youtube className="w-4 h-4 text-red-400" />
                              <span>
                                {t.youtube.clipPrefix} ({matchedVideo.duration})
                              </span>
                              <ExternalLink className="w-3 h-3 opacity-70" />
                            </a>
                          ) : (
                            <Link
                              href={detailHref}
                              className="h-10 px-4 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-semibold text-text-muted hover:text-text flex items-center justify-center gap-2 transition-colors"
                            >
                              <span>{t.collections.viewInsideItems}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="glass-card rounded-card-lg p-12 text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-surface-2 border border-border flex items-center justify-center text-accent">
              <Search className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-text">{t.catalog.emptyTitle}</h2>
            <p className="text-sm text-text-muted max-w-md">{t.catalog.emptyDescription}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-white text-sm font-medium shadow-glow hover:bg-accent-hover transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.catalog.showAllProducts}</span>
            </button>
          </div>
        )}

        {/* Shared-Element 3D Product Quick-View Modal (for standalone products) */}
        {modalLoaded && (
          <ProductQuickViewModal
            products={filteredStandaloneProducts}
            activeSlug={activeSlug}
            layoutPrefix="catalog"
            onSelectSlug={setActiveSlug}
          />
        )}
      </div>
    </LayoutGroup>
  );
}
