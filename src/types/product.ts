export type PedGender = "male" | "female" | "both";
export type ItemType = "prop" | "drawable";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export type ProductImageKind = "standalone" | "group" | "gallery";

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
  kind?: ProductImageKind;
  label?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_id: string;
  category?: Category;
  ped_gender: PedGender;
  item_type: ItemType;
  polycount?: number;
  texture_count?: number;
  price?: number;
  model_url?: string;
  /** ลิงก์วิดีโอพรีวิวสินค้าบน YouTube (ถ้ามีเฉพาะสินค้าที่ตรงชื่อ) */
  video_url?: string;
  /** รูปเดี่ยว Stand-alone (ตั้งชื่อลงท้าย 01 เช่น Duck01.jpg) */
  thumbnail_url: string;
  /** รูปรวมหลายมุม (ตั้งชื่อลงท้าย G01 เช่น DuckG01.jpg) */
  group_image_url?: string;
  images?: ProductImage[];
  tags?: string[];
  is_featured: boolean;
  is_published: boolean;
  created_at?: string;
  badge?: "NEW" | "HOT" | "EXCLUSIVE" | string;
}

export interface Bundle {
  id: string;
  slug: string;
  name: string;
  description: string;
  cover_url?: string;
  price?: number;
  is_published: boolean;
  created_at?: string;
  products?: Product[];
}

export interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
}

export interface SiteSettings {
  hero: {
    badgeText?: string;
    titlePrefix: string;
    brandWord: string;
    titleSuffix: string;
    subtitle: string;
    ctaButtonText: string;
    discordButtonText: string;
  };
  stats: StatItem[];
  social: {
    discord: string;
    youtube?: string;
  };
  footer: {
    tagline: string;
    copyright: string;
  };
}
