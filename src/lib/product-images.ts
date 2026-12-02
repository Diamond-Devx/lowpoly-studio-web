import { Product, ProductImage } from "@/types/product";

export interface ResolvedProductMedia {
  /** รูปเดี่ยว Stand-alone (*01) */
  standaloneUrl: string;
  /** รูปรวม / ภาพหลายมุม (*G01) */
  groupUrl?: string;
  /** รายการรูปทั้งหมดสำหรับ Gallery / Switcher (เรียง 01 → G01 → เพิ่มเติม) */
  galleryImages: ProductImage[];
}

/**
 * Resolves the 2 primary product image slots:
 * 1. Standalone (`*01`) — primary card thumbnail
 * 2. Group overview (`*G01`) — hover preview on card + switcher in modal/detail
 */
export function getProductMedia(product: Product): ResolvedProductMedia {
  const standaloneFromList = product.images?.find((img) => img.kind === "standalone");
  const groupFromList = product.images?.find((img) => img.kind === "group");

  const standaloneUrl =
    product.thumbnail_url || standaloneFromList?.url || "/images/placeholders/cap.svg";
  const groupUrl = product.group_image_url || groupFromList?.url;

  const galleryImages: ProductImage[] = [
    {
      id: standaloneFromList?.id || `${product.id}-01`,
      product_id: product.id,
      url: standaloneUrl,
      sort_order: 1,
      kind: "standalone",
      label: standaloneFromList?.label || "รูปเดี่ยว (01)",
    },
  ];

  if (groupUrl) {
    galleryImages.push({
      id: groupFromList?.id || `${product.id}-G01`,
      product_id: product.id,
      url: groupUrl,
      sort_order: 2,
      kind: "group",
      label: groupFromList?.label || "รูปรวม (G01)",
    });
  }

  // Append any additional gallery images beyond the 2 primary slots
  if (product.images && product.images.length > 0) {
    for (const img of product.images) {
      if (img.kind === "standalone" || img.kind === "group") continue;
      if (img.url === standaloneUrl || (groupUrl && img.url === groupUrl)) continue;
      galleryImages.push({
        ...img,
        kind: img.kind ?? "gallery",
        label: img.label || `ภาพเพิ่มเติม`,
      });
    }
  }

  return { standaloneUrl, groupUrl, galleryImages };
}
