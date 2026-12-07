"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LayoutGroup } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ProductCard } from "@/components/products/ProductCard";
import { Product } from "@/types/product";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

const ProductQuickViewModal = dynamic(
  () =>
    import("@/components/products/ProductQuickViewModal").then(
      (mod) => mod.ProductQuickViewModal
    ),
  { ssr: false }
);

interface LatestReleasesProps {
  products: Product[];
}

export function LatestReleasesSection({ products }: LatestReleasesProps) {
  const { t } = useLanguage();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);
  const visibleProducts = products.slice(0, 4);

  if (visibleProducts.length === 0) {
    return null;
  }

  const handleOpenProduct = (product: Product) => {
    setModalLoaded(true);
    setActiveSlug(product.slug);
  };

  return (
    <LayoutGroup id="home-latest-releases">
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <ScrollReveal>
              <div className="flex items-center gap-2 text-accent text-xs font-semibold uppercase tracking-widest mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.latestReleases.eyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text">
                {t.latestReleases.title}
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent font-medium transition-colors group"
              >
                <span>{t.latestReleases.viewAll}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </ScrollReveal>
          </div>

          {/* Balanced Cards Grid (opens shared-element 3D Quick-View modal on click) */}
          <div
            className={cn(
              "grid",
              visibleProducts.length >= 4
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                : "grid-cols-1 md:grid-cols-3 gap-8"
            )}
          >
            {visibleProducts.map((product, index) => (
              <ScrollReveal key={product.id} delay={index * 0.12} className="h-full">
                <ProductCard
                  product={product}
                  layoutPrefix="home-latest"
                  onSelect={handleOpenProduct}
                />
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Shared-Element 3D Popup Modal (lazy-loaded on first click) */}
        {modalLoaded && (
          <ProductQuickViewModal
            products={visibleProducts}
            activeSlug={activeSlug}
            layoutPrefix="home-latest"
            onSelectSlug={setActiveSlug}
          />
        )}
      </section>
    </LayoutGroup>
  );
}
