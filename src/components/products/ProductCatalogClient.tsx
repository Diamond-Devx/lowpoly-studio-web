"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import { Search, X, Sparkles, ArrowUpDown, RotateCcw, ChevronDown } from "lucide-react";
import { Category, Product } from "@/types/product";
import { ProductCard } from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import {
  CATALOG_CATEGORIES,
  matchesProductSearch,
  resolveCatalogCategory,
} from "@/lib/product-category";

const ProductQuickViewModal = dynamic(
  () =>
    import("@/components/products/ProductQuickViewModal").then(
      (mod) => mod.ProductQuickViewModal
    ),
  { ssr: false }
);

type SortOption = "newest" | "name" | "price-asc" | "price-desc";

interface ProductCatalogClientProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
}

export function ProductCatalogClient({
  products,
  initialCategory = "all",
  initialQuery = "",
}: ProductCatalogClientProps) {
  const prefersReducedMotion = useReducedMotion();
  const { t, translateCategory, translateProductDescription } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const normalized = initialCategory.toLowerCase();
    return normalized === "fashion" || normalized === "models" ? normalized : "all";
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

  const handleOpenProduct = (product: Product) => {
    setModalLoaded(true);
    setActiveSlug(product.slug);
  };

  // Pick up optional ?category= or ?q= from deep links (e.g. breadcrumbs) without forcing dynamic SSR
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category")?.toLowerCase();
    const q = params.get("q");
    if (cat && CATALOG_CATEGORIES.some((c) => c.slug === cat)) {
      setSelectedCategory(cat);
    }
    if (q) {
      setSearchQuery(q);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    const matched = products.filter((product) => {
      if (selectedCategory !== "all" && resolveCatalogCategory(product) !== selectedCategory) {
        return false;
      }
      if (
        !matchesProductSearch(product, searchQuery, {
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
    products,
    searchQuery,
    selectedCategory,
    sortBy,
    translateCategory,
    translateProductDescription,
  ]);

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
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[840px] h-[460px] ambient-glow-soft pointer-events-none -z-10" />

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

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-2/80 border border-border text-xs text-text-muted self-start md:self-auto">
            <span>{t.catalog.showingPrefix}</span>
            <span className="font-bold text-accent font-mono">{filteredProducts.length}</span>
            <span>
              {t.catalog.showingOf} {products.length} {t.catalog.showingUnit}
            </span>
          </div>
        </div>

        {/* Search & Sort Bar + Category Chips */}
        <div className="glass-card rounded-card-lg p-4 sm:p-5 mb-6 flex flex-col gap-4">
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

          {/* Category Chips (All / Fashion / Models only) */}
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
                {t.catalog.allCategories} ({products.length})
              </span>
            </button>

            {CATALOG_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.slug;
              const count = products.filter((p) => resolveCatalogCategory(p) === cat.slug).length;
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

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <motion.div
            layout={!prefersReducedMotion}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  layoutPrefix="catalog"
                  onSelect={handleOpenProduct}
                />
              ))}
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

        {/* Shared-Element 3D Product Quick-View Modal (lazy-loaded on first click) */}
        {modalLoaded && (
          <ProductQuickViewModal
            products={filteredProducts}
            activeSlug={activeSlug}
            layoutPrefix="catalog"
            onSelectSlug={setActiveSlug}
          />
        )}
      </div>
    </LayoutGroup>
  );
}
