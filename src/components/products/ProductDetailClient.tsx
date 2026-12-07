"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ChevronRight,
  Disc as DiscordIcon,
  Copy,
  Check,
  Box,
  Image as ImageIcon,
  Cpu,
  Layers,
  ShieldCheck,
  CheckCircle2,
  X,
  ZoomIn,
  Tag,
  ArrowLeft,
  Users,
  FileCode2,
  Gauge,
  PackageCheck,
  Terminal,
  HelpCircle,
  UserCheck,
  Pencil,
  Youtube,
  ExternalLink,
} from "lucide-react";
import { Product } from "@/types/product";
import { Product3DViewer } from "@/components/products/Product3DViewer";
import { ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/Button";
import { Watermark } from "@/components/ui/Watermark";
import { useDiscordModal } from "@/context/DiscordModalContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useAdminEdit } from "@/context/AdminEditContext";
import { getProductMedia } from "@/lib/product-images";
import { shouldShowPedGender } from "@/lib/product-category";
import {
  YOUTUBE_CHANNEL_URL,
  getYouTubeEmbedUrl,
  getYouTubeWatchUrl,
} from "@/lib/youtube";
import { cn } from "@/lib/utils";

const FiveMPedPreviewViewer = dynamic(
  () =>
    import("@/components/products/FiveMPedPreviewViewer").then(
      (mod) => mod.FiveMPedPreviewViewer
    ),
  { ssr: false }
);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const prefersReducedMotion = useReducedMotion();
  const { openDiscordModal } = useDiscordModal();
  const { editMode } = useAuth();
  const { openEditProduct } = useAdminEdit();
  const {
    t,
    formatGender,
    formatPriceLocalized,
    translateCategory,
    translateImageLabel,
    translateProductDescription,
  } = useLanguage();
  const { standaloneUrl, galleryImages: rawGalleryImages } = getProductMedia(product);
  // Hide group/collection banner (G01) on individual item views because the Collection page already displays it
  const galleryImages = rawGalleryImages.filter((img) => img.kind !== "group");
  const showPedGender = shouldShowPedGender(product);
  const has3DModel = Boolean(product.model_url?.trim());
  const videoEmbedUrl = getYouTubeEmbedUrl(product.video_url);
  const videoWatchUrl = getYouTubeWatchUrl(product.video_url);
  const defaultViewMode: "3d" | "ped" | "video" | "image" = has3DModel
    ? "3d"
    : videoEmbedUrl
      ? "video"
      : "image";
  const [viewMode, setViewMode] = useState<"3d" | "ped" | "video" | "image">(defaultViewMode);
  const [selectedImageId, setSelectedImageId] = useState<string>(galleryImages[0]?.id || "thumb");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [previewSizeBytes, setPreviewSizeBytes] = useState<number | null>(null);

  const selectedImage =
    galleryImages.find((img) => img.id === selectedImageId) || galleryImages[0];
  const selectedImageUrl = selectedImage?.url || standaloneUrl;
  const resourceName = `lp_${product.slug.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").toLowerCase()}`;
  const serverCfgSnippet = `ensure ${resourceName}`;

  const polyBudgetPercent = product.polycount
    ? Math.min(100, Math.max(4, Math.round((product.polycount / 10000) * 100)))
    : 12;
  const perfTierLabel =
    !product.polycount || product.polycount <= 2000
      ? t.productDetail.perfTierUltra
      : product.polycount <= 5000
        ? t.productDetail.perfTierHigh
        : t.productDetail.perfTierDetailed;

  // Fetch actual preview .glb file size via HEAD request for accurate technical specs
  useEffect(() => {
    setPreviewSizeBytes(null);
    if (!product.model_url) return;
    const controller = new AbortController();
    fetch(product.model_url, { method: "HEAD", signal: controller.signal })
      .then((res) => {
        if (!res.ok) return;
        const raw = res.headers.get("content-length");
        const parsed = raw ? Number(raw) : NaN;
        if (Number.isFinite(parsed) && parsed > 0) {
          setPreviewSizeBytes(parsed);
        }
      })
      .catch(() => {
        // Silently ignore network/CORS/abort errors and show graceful fallback
      });
    return () => controller.abort();
  }, [product.model_url]);

  // Reset gallery selection when navigating to a different product
  useEffect(() => {
    setViewMode(defaultViewMode);
    setSelectedImageId(galleryImages[0]?.id || "thumb");
    setLightboxUrl(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // Reset fade-in state whenever selected image changes
  useEffect(() => {
    setImageLoaded(false);
  }, [selectedImageUrl, viewMode]);

  // Close lightbox with Escape
  useEffect(() => {
    if (!lightboxUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxUrl(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxUrl]);

  const handleCopyUrl = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleCopySnippet = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(serverCfgSnippet).then(() => {
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    });
  };

  return (
    <div className="relative pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Background Ambient Glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[880px] h-[520px] ambient-glow-soft pointer-events-none -z-10" />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-text-muted"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-accent transition-colors">
              {t.nav.home}
            </Link>
          </li>
          <li>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </li>
          <li>
            <Link href="/products" className="hover:text-accent transition-colors">
              {t.nav.products}
            </Link>
          </li>
          {product.category && (
            <>
              <li>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </li>
              <li>
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="hover:text-accent transition-colors"
                >
                  {translateCategory(product.category.slug, product.category.name)}
                </Link>
              </li>
            </>
          )}
          <li>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </li>
          <li className="text-text font-medium truncate max-w-[200px] sm:max-w-xs" aria-current="page">
            {product.name}
          </li>
        </ol>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.productDetail.backToCatalog}</span>
        </Link>
      </nav>

      {/* Top Split Layout: Large Media / 3D Left + Info Panel Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Interactive 3D Viewer / Media Switcher */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative h-[380px] sm:h-[500px] lg:h-[560px]">
            {viewMode === "3d" && has3DModel ? (
              <Product3DViewer
                modelUrl={product.model_url}
                productName={product.name}
                posterUrl={standaloneUrl}
                className="h-full"
                showAnglePresets
              />
            ) : viewMode === "ped" && has3DModel ? (
              <FiveMPedPreviewViewer
                modelUrl={product.model_url}
                productName={product.name}
                productSlug={product.slug}
                productTags={product.tags}
                categorySlug={product.category?.slug}
                defaultGender={product.ped_gender}
                className="h-full"
              />
            ) : viewMode === "video" && videoEmbedUrl ? (
              <div className="relative w-full h-full rounded-card-lg bg-bg border border-border overflow-hidden flex flex-col">
                <div className="px-4 py-2.5 bg-surface/90 border-b border-border flex items-center justify-between gap-2 shrink-0">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-text">
                    <Youtube className="w-4 h-4 text-red-400" />
                    <span>{t.youtube.previewHeader}</span>
                  </span>
                  {videoWatchUrl && (
                    <a
                      href={videoWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-text-muted hover:text-red-400 transition-colors"
                    >
                      <span>{t.youtube.openOnYoutube}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="relative flex-1 w-full bg-black">
                  <iframe
                    src={videoEmbedUrl}
                    title={`${product.name} YouTube Preview`}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            ) : (
              <div
                className="relative w-full h-full rounded-card-lg bg-surface-2/70 border border-border overflow-hidden select-none [-webkit-touch-callout:none]"
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
              >
                <div className="absolute inset-0 bg-radial-hero opacity-30 pointer-events-none" />
                {selectedImage && (
                  <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-border text-xs font-medium text-text-muted">
                    <ImageIcon className="w-3.5 h-3.5 text-accent" />
                    <span>{translateImageLabel(selectedImage.kind, selectedImage.label)}</span>
                  </div>
                )}
                {!imageLoaded && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-2/50 pointer-events-none">
                    <div className="w-8 h-8 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
                  </div>
                )}
                <div className="absolute inset-8 sm:inset-10 pointer-events-none">
                  <Image
                    key={`${product.id}-${selectedImageUrl}`}
                    src={selectedImageUrl}
                    alt={`${product.name} ${selectedImage ? translateImageLabel(selectedImage.kind, selectedImage.label) : ""}`.trim()}
                    fill
                    onLoad={() => setImageLoaded(true)}
                    onError={() => setImageLoaded(true)}
                    className={cn(
                      "object-contain transition-opacity duration-200",
                      imageLoaded ? "opacity-100" : "opacity-0"
                    )}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    priority
                  />
                </div>
                <Watermark overlayOnly />
                <button
                  type="button"
                  onClick={() => setLightboxUrl(selectedImageUrl)}
                  className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface/85 backdrop-blur-md border border-border text-xs text-text hover:text-accent hover:border-accent/40 transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{t.productDetail.zoomImage}</span>
                </button>
              </div>
            )}
          </div>

          {/* Media Mode Switcher Strip */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {has3DModel && (
              <>
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={cn(
                    "shrink-0 h-16 px-4 rounded-2xl border flex items-center gap-2 text-xs font-semibold transition-all",
                    viewMode === "3d"
                      ? "bg-accent/15 border-accent text-accent shadow-glow"
                      : "bg-surface/70 border-border text-text-muted hover:text-text hover:border-accent/40"
                  )}
                >
                  <Box className="w-4 h-4" />
                  <span>{t.productDetail.model3d}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("ped")}
                  className={cn(
                    "shrink-0 h-16 px-4 rounded-2xl border flex items-center gap-2 text-xs font-semibold transition-all",
                    viewMode === "ped"
                      ? "bg-accent/15 border-accent text-accent shadow-glow"
                      : "bg-surface/70 border-accent/25 text-text hover:text-accent hover:border-accent/50"
                  )}
                >
                  <UserCheck className="w-4 h-4 text-accent" />
                  <span>{t.productDetail.compareFiveMPed}</span>
                </button>
              </>
            )}

            {videoEmbedUrl && (
              <button
                type="button"
                onClick={() => setViewMode("video")}
                className={cn(
                  "shrink-0 h-16 px-4 rounded-2xl border flex items-center gap-2 text-xs font-semibold transition-all",
                  viewMode === "video"
                    ? "bg-red-500/15 border-red-400 text-red-300 shadow-glow"
                    : "bg-surface/70 border-red-500/25 text-text hover:text-red-300 hover:border-red-400/50"
                )}
              >
                <Youtube className="w-4 h-4 text-red-400" />
                <span>{t.youtube.videoTab}</span>
              </button>
            )}

            {galleryImages.slice(0, 6).map((img, idx) => {
              const isSelected = viewMode === "image" && selectedImage?.id === img.id;
              const imgLabel = img.label
                ? translateImageLabel(img.kind, img.label)
                : `${t.productDetail.imageNumber} ${idx + 1}`;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setSelectedImageId(img.id);
                    setViewMode("image");
                  }}
                  aria-label={imgLabel || `${t.productDetail.previewImageAria} ${idx + 1}`}
                  className={cn(
                    "shrink-0 h-16 pl-2 pr-3.5 rounded-2xl border bg-surface/70 flex items-center gap-2.5 transition-all",
                    isSelected
                      ? "bg-accent/15 border-accent text-accent shadow-glow"
                      : "border-border text-text-muted hover:text-text hover:border-accent/40"
                  )}
                >
                  <span className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-2/80 border border-border shrink-0">
                    <Image
                      src={img.url}
                      alt={`${product.name} ${imgLabel}`}
                      fill
                      className="object-contain p-1"
                      sizes="48px"
                    />
                  </span>
                  <span className="text-xs font-medium whitespace-nowrap">{imgLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Info Panel (3 Highlight Rows + Primary CTA) */}
        <div className="lg:col-span-5 glass-card rounded-card-lg p-6 sm:p-8 flex flex-col gap-6">
          {editMode && (
            <button
              type="button"
              onClick={() => openEditProduct(product)}
              className="w-full py-2.5 px-4 rounded-2xl bg-accent/15 hover:bg-accent/25 border border-accent/45 text-accent text-xs font-semibold flex items-center justify-center gap-2 shadow-glow transition-colors"
            >
              <Pencil className="w-4 h-4" />
              <span>แก้ไขสินค้านี้ (ราคา / รูป / โมเดล 3D / รายละเอียด)</span>
            </button>
          )}
          {/* Header Badges & Title */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-semibold uppercase tracking-wider">
                {translateCategory(product.category?.slug, product.category?.name)}
              </span>
              {product.badge && (
                <span className="px-2.5 py-1 rounded-full bg-accent text-white text-[11px] font-bold uppercase tracking-wider">
                  {product.badge}
                </span>
              )}
              {showPedGender && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-2 border border-border text-text-muted text-[11px] font-medium">
                  <Users className="w-3 h-3 text-accent" />
                  <span>{formatGender(product.ped_gender)}</span>
                </span>
              )}
              <span className="text-xs font-mono text-text-muted uppercase">
                {product.item_type === "prop" ? t.product.fiveMProp : t.product.fiveMCloth}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span
                className={cn(
                  "font-extrabold",
                  product.price_mode === "contact" ||
                    (product.price_mode !== "free" &&
                      product.price_mode !== "buy" &&
                      (product.price === undefined || product.price === null))
                    ? "text-2xl text-amber-300"
                    : "text-3xl text-accent"
                )}
              >
                {formatPriceLocalized(product.price, product.price_mode)}
              </span>
              {product.price_mode !== "contact" && product.price_mode !== "free" && (product.price ?? 0) > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/35 text-accent text-xs font-bold uppercase tracking-wider">
                  {t.product.buyLabel}
                </span>
              )}
              <span className="text-xs text-text-muted">
                {t.productDetail.startingLicenseNote}
              </span>
            </div>
          </div>

          {/* 3 Highlight Rows (Reference Layout) */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-surface-2/70 border border-border">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-text-muted">
                  {t.productDetail.categoryTypeTitle}
                </span>
                <span className="block text-sm font-semibold text-text">
                  {translateCategory(product.category?.slug, product.category?.name)} ·{" "}
                  {product.item_type === "prop" ? t.product.attachProp : t.product.drawableCloth}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-surface-2/70 border border-border">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-text-muted">{t.productDetail.specsTitle}</span>
                <span className="block text-sm font-semibold text-text">
                  {product.polycount
                    ? `${product.polycount.toLocaleString()} ${t.productDetail.trianglesUnit}`
                    : t.productDetail.lowpolyOptimized}{" "}
                  ·{" "}
                  {product.texture_count
                    ? `${product.texture_count} ${t.productDetail.hdTextureMapsUnit}`
                    : t.productDetail.hdTextures}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-surface-2/70 border border-border">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-text-muted">
                  {t.productDetail.deliveryTitle}
                </span>
                <span className="block text-sm font-semibold text-text">
                  {t.productDetail.deliverySubtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Discord CTA + Copy Link */}
          <div className="flex flex-col gap-3 pt-2 border-t border-border">
            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center shadow-glow-lg font-semibold"
              onClick={() =>
                openDiscordModal({
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                })
              }
            >
              <DiscordIcon className="w-5 h-5" />
              <span>
                {product.price_mode === "contact" ||
                (product.price_mode !== "free" &&
                  product.price_mode !== "buy" &&
                  (product.price === undefined || product.price === null))
                  ? t.product.inquirePrice
                  : `${t.product.buyLabel} · ${t.productDetail.orderDiscord}`}
              </span>
            </Button>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="w-full h-11 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-sm font-medium text-text flex items-center justify-center gap-2 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-accent" />
                  <span className="text-accent">{t.productDetail.linkCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-text-muted" />
                  <span>{t.productDetail.copyPageLink}</span>
                </>
              )}
            </button>
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border">
              <Tag className="w-3.5 h-3.5 text-text-muted mr-1" />
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-surface-2 border border-border text-xs text-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Official YouTube Showcase Section (Rendered ONLY for matching products with video_url) */}
      {videoEmbedUrl && (
        <section className="mt-14 glass-card rounded-card-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-xs font-semibold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
                <Youtube className="w-4 h-4" />
                <span>{t.youtube.showcaseEyebrow}</span>
              </span>
              <h2 className="text-2xl font-extrabold text-text mt-1">
                {t.youtube.showcaseHeading}
              </h2>
              <p className="text-xs sm:text-sm text-text-muted mt-1">
                {t.youtube.showcaseDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {videoWatchUrl && (
                <a
                  href={videoWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-surface-2 hover:bg-surface border border-border hover:border-red-400/50 text-xs font-medium text-text hover:text-red-300 transition-colors"
                >
                  <span>{t.youtube.openFullVideo}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-xs font-semibold text-red-300 transition-colors"
              >
                <Youtube className="w-3.5 h-3.5" />
                <span>@lowpolystudio_fivem</span>
              </a>
            </div>
          </div>

          <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-border bg-black">
            <iframe
              src={videoEmbedUrl}
              title={`${product.name} Official YouTube Showcase`}
              className="absolute inset-0 w-full h-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {/* Deep Details, Package Contents, Performance Meter & Full Technical Spec Sheet */}
      <section className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Overview & Package Contents */}
          <div className="glass-card rounded-card-lg p-6 sm:p-8">
            <h2 className="text-xl font-bold text-text mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-accent" />
              <span>{t.productDetail.detailsHeading}</span>
            </h2>
            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
              {translateProductDescription(product.slug, product.description)}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-text-muted">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{t.productDetail.detailBullet1}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{t.productDetail.detailBullet2}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{t.productDetail.detailBullet3}</span>
              </li>
            </ul>

            {/* What's Included in the Package */}
            <div className="mt-7 pt-6 border-t border-border">
              <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-accent" />
                <span>{t.productDetail.packageHeading}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-text-muted">
                <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{t.productDetail.packageItem1}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{t.productDetail.packageItem2}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>
                    {product.item_type === "prop"
                      ? t.productDetail.packageItem3Prop
                      : t.productDetail.packageItem3Cloth}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{t.productDetail.packageItem4}</span>
                </div>
              </div>
            </div>
          </div>

          {/* FiveM Performance & Optimization Meter */}
          <div className="glass-card rounded-card-lg p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-text flex items-center gap-2">
                <Gauge className="w-4 h-4 text-accent" />
                <span>{t.productDetail.perfHeading}</span>
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-semibold">
                {perfTierLabel}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-surface-2 border border-border overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent to-sky-400 transition-all duration-500"
                style={{ width: `${polyBudgetPercent}%` }}
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span>
                {t.productDetail.perfBudgetPrefix}{" "}
                <strong className="text-text font-mono">{polyBudgetPercent}%</strong>{" "}
                {t.productDetail.perfBudgetSuffix}
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-surface-2 border border-border text-[11px] text-text-muted">
                  {t.productDetail.perfLodBadge}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-surface-2 border border-border text-[11px] text-accent">
                  {t.productDetail.perfFpsBadge}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Deep Technical & File Specifications Sheet */}
        <div className="lg:col-span-5 glass-card rounded-card-lg p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-xl font-bold text-text mb-4 flex items-center gap-2">
              <FileCode2 className="w-5 h-5 text-accent" />
              <span>{t.productDetail.techSpecsHeading}</span>
            </h2>
            <dl className="divide-y divide-border text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specCategory}</dt>
                <dd className="font-medium text-text text-right">
                  {product.category
                    ? translateCategory(product.category.slug, product.category.name)
                    : "-"}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specItemType}</dt>
                <dd className="font-medium text-text uppercase font-mono text-right">
                  {product.item_type === "prop" ? t.product.attachProp : t.product.drawableCloth}
                </dd>
              </div>
              {showPedGender && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-text-muted shrink-0">{t.productDetail.specPedGender}</dt>
                  <dd className="font-medium text-text text-right">
                    {formatGender(product.ped_gender)}
                  </dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specFormat}</dt>
                <dd className="font-medium text-text font-mono text-xs text-right">
                  {product.item_type === "prop"
                    ? t.productDetail.specFormatValueProp
                    : t.productDetail.specFormatValueCloth}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specPolycount}</dt>
                <dd className="font-medium text-text font-mono text-right">
                  {product.polycount ? `${product.polycount.toLocaleString()} tris` : "-"}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specTextures}</dt>
                <dd className="font-medium text-text text-right">
                  {product.texture_count ? `${product.texture_count} HD Maps` : "HD"}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specFileSize}</dt>
                <dd className="font-medium text-text font-mono text-xs text-right">
                  {previewSizeBytes
                    ? `${formatFileSize(previewSizeBytes)} · ${t.productDetail.specFileSizePreviewSuffix}`
                    : t.productDetail.specFileSizeFallback}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specCompatibility}</dt>
                <dd className="font-medium text-text text-xs text-right">
                  {t.productDetail.specCompatibilityValue}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specFramework}</dt>
                <dd className="font-medium text-text text-xs text-right">
                  {t.productDetail.specFrameworkValue}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-text-muted shrink-0">{t.productDetail.specLicense}</dt>
                <dd className="font-medium text-text text-xs text-right">
                  {t.productDetail.specLicenseValue}
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-xs text-text-muted pt-3 border-t border-border">
            {t.productDetail.legalNotePrefix}{" "}
            <Link href="/legal" className="text-accent hover:underline">
              {t.productDetail.legalNoteLink}
            </Link>
          </p>
        </div>
      </section>

      {/* Step-by-Step FiveM Installation & Usage Guide */}
      <section className="mt-14 glass-card rounded-card-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="text-xs font-semibold text-accent uppercase tracking-widest flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              <span>{t.productDetail.installEyebrow}</span>
            </span>
            <h2 className="text-2xl font-extrabold text-text mt-1">
              {t.productDetail.installHeading}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {t.productDetail.installSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: "01",
              title: t.productDetail.installStep1Title,
              desc: t.productDetail.installStep1Desc,
            },
            {
              step: "02",
              title: t.productDetail.installStep2Title,
              desc: t.productDetail.installStep2Desc,
            },
            {
              step: "03",
              title: t.productDetail.installStep3Title,
              desc: t.productDetail.installStep3Desc,
            },
            {
              step: "04",
              title:
                product.item_type === "prop"
                  ? t.productDetail.installStep4TitleProp
                  : t.productDetail.installStep4TitleCloth,
              desc:
                product.item_type === "prop"
                  ? t.productDetail.installStep4DescProp
                  : t.productDetail.installStep4DescCloth,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-4 rounded-2xl bg-surface-2/65 border border-border flex flex-col gap-2"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-accent/15 border border-accent/30 text-accent font-mono text-xs font-bold">
                {item.step}
              </span>
              <h3 className="text-sm font-bold text-text">{item.title}</h3>
              <p className="text-xs text-text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Copyable server.cfg Snippet */}
        <div className="mt-6 p-4 rounded-2xl bg-bg/70 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[11px] uppercase tracking-wider text-text-muted mb-1">
              {t.productDetail.installConfigLabel}
            </span>
            <code className="block text-xs sm:text-sm font-mono text-accent truncate">
              {serverCfgSnippet}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopySnippet}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-xs font-medium text-text transition-colors"
          >
            {copiedSnippet ? (
              <>
                <Check className="w-3.5 h-3.5 text-accent" />
                <span className="text-accent">{t.productDetail.snippetCopied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-text-muted" />
                <span>{t.productDetail.copySnippet}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Screenshots Grid (3x2) */}
      <section className="mt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-xs font-semibold text-accent uppercase tracking-widest flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{t.productDetail.galleryEyebrow}</span>
            </span>
            <h2 className="text-2xl font-extrabold text-text mt-1">
              {t.productDetail.galleryHeading}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {t.productDetail.gallerySubtitle}
            </p>
          </div>
          <span className="text-xs text-text-muted shrink-0">
            {galleryImages.length} {t.productDetail.imagesUnit}
          </span>
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-5",
            galleryImages.length <= 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
          )}
        >
          {galleryImages.slice(0, 6).map((img, idx) => {
            const imgLabel = img.label ? translateImageLabel(img.kind, img.label) : undefined;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxUrl(img.url)}
                onContextMenu={(e) => e.preventDefault()}
                className="group relative aspect-[4/3] rounded-card bg-surface/75 border border-border hover:border-accent/50 hover:shadow-glow overflow-hidden flex items-center justify-center p-6 transition-all duration-300 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="absolute inset-0 bg-radial-hero opacity-25 pointer-events-none" />
                {imgLabel && (
                  <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-border text-[11px] font-medium text-text-muted group-hover:text-accent group-hover:border-accent/40 transition-colors">
                    {imgLabel}
                  </div>
                )}
                <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105 pointer-events-none">
                  <Image
                    src={img.url}
                    alt={`${product.name} ${imgLabel || `screenshot ${idx + 1}`}`}
                    fill
                    className="object-contain"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="absolute top-3 right-3 z-20 p-2 rounded-xl bg-surface/80 border border-border text-text-muted opacity-0 group-hover:opacity-100 group-hover:text-accent transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>
                <Watermark overlayOnly />
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ & License Highlights */}
      <section className="mt-14">
        <div className="mb-6">
          <span className="text-xs font-semibold text-accent uppercase tracking-widest flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t.productDetail.faqEyebrow}</span>
          </span>
          <h2 className="text-2xl font-extrabold text-text mt-1">
            {t.productDetail.faqHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { q: t.productDetail.faq1Q, a: t.productDetail.faq1A },
            { q: t.productDetail.faq2Q, a: t.productDetail.faq2A },
            { q: t.productDetail.faq3Q, a: t.productDetail.faq3A },
            { q: t.productDetail.faq4Q, a: t.productDetail.faq4A },
          ].map((faq, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl p-5 flex flex-col gap-2"
            >
              <h3 className="text-sm font-bold text-text">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-border">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold text-accent uppercase tracking-widest">
                {t.productDetail.relatedEyebrow}
              </span>
              <h2 className="text-2xl font-extrabold text-text mt-1">
                {t.productDetail.relatedHeading}
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs sm:text-sm text-text-muted hover:text-accent transition-colors"
            >
              {t.productDetail.viewAllArrow}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} layoutPrefix="related" />
            ))}
          </div>
        </section>
      )}

      {/* Screenshot Lightbox */}
      <AnimatePresence>
        {lightboxUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              onClick={() => setLightboxUrl(null)}
              className="fixed inset-0 bg-bg/90 backdrop-blur-md"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.productDetail.lightboxAria}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
              className="relative z-10 w-full max-w-4xl aspect-[4/3] rounded-card-lg bg-surface border border-accent/30 shadow-glow-lg overflow-hidden p-8 flex items-center justify-center select-none"
              onContextMenu={(e) => e.preventDefault()}
            >
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                aria-label={t.productDetail.closeLightboxAria}
                className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative w-full h-full pointer-events-none">
                <Image
                  key={lightboxUrl}
                  src={lightboxUrl}
                  alt={product.name}
                  fill
                  className="object-contain"
                  sizes="90vw"
                />
              </div>
              <Watermark overlayOnly />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
