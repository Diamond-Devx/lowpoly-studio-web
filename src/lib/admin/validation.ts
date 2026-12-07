import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
    "ต้องเป็น URL (https://...) หรือ path ที่ขึ้นต้นด้วย /"
  );

export const productImageInputSchema = z.object({
  url: urlOrPathSchema.refine((v) => v.length > 0, "กรุณาระบุ URL รูปภาพ"),
  kind: z.enum(["standalone", "group", "gallery"]).default("gallery"),
  label: z.string().trim().max(80).optional(),
  sort_order: z.number().int().min(0).default(0),
});

export const productFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "ชื่อสินค้าต้องยาวอย่างน้อย 2 ตัวอักษร").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug ต้องยาวอย่างน้อย 2 ตัวอักษร")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug ใช้ได้เฉพาะ a-z, 0-9 และขีดกลาง (-)"),
  description: z.string().trim().max(3000).default(""),
  category_id: z.string().uuid().optional().nullable().or(z.literal("")),
  ped_gender: z.enum(["male", "female", "both"]).default("both"),
  item_type: z.enum(["prop", "drawable"]).default("prop"),
  polycount: z.number().int().min(0).max(5000000).nullable().optional(),
  texture_count: z.number().int().min(0).max(500).nullable().optional(),
  price: z.number().min(0).max(10000000).nullable().optional(),
  price_mode: z.enum(["buy", "contact", "free"]).optional(),
  badge: z.string().trim().max(24).optional().nullable(),
  model_url: urlOrPathSchema.optional().nullable(),
  video_url: urlOrPathSchema.optional().nullable(),
  thumbnail_url: urlOrPathSchema.refine((v) => v.length > 0, "กรุณาอัปโหลดรูปเดี่ยว (01)"),
  group_image_url: urlOrPathSchema.optional().nullable(),
  images: z.array(productImageInputSchema).default([]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(1, "กรุณาระบุชื่อหมวดหมู่").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "กรุณาระบุ slug")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug ใช้ได้เฉพาะ a-z, 0-9 และขีดกลาง (-)"),
  sort_order: z.number().int().min(0).default(0),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

export const bundleFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "กรุณาระบุชื่อชุดสินค้า").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "กรุณาระบุ slug")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug ใช้ได้เฉพาะ a-z, 0-9 และขีดกลาง (-)"),
  description: z.string().trim().max(2000).default(""),
  cover_url: urlOrPathSchema.optional().nullable(),
  price: z.number().min(0).max(10000000).nullable().optional(),
  price_mode: z.enum(["buy", "contact", "free"]).optional(),
  is_published: z.boolean().default(true),
  product_ids: z.array(z.string().uuid()).default([]),
});

export type BundleFormInput = z.infer<typeof bundleFormSchema>;

export const statItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(60),
  value: z.number().min(0).max(9999999),
  prefix: z.string().max(12).optional(),
  suffix: z.string().max(12).optional(),
  visible: z.boolean().optional(),
  autoMode: z
    .enum(["manual", "model_count", "avg_polycount", "max_polycount", "trusted_servers"])
    .optional(),
});

export const siteSettingsFormSchema = z.object({
  hero: z.object({
    badgeText: z.string().trim().max(60).optional(),
    titlePrefix: z.string().trim().min(1).max(60),
    brandWord: z.string().trim().min(1).max(60),
    titleSuffix: z.string().trim().min(1).max(80),
    subtitle: z.string().trim().min(1).max(400),
    ctaButtonText: z.string().trim().min(1).max(60),
    discordButtonText: z.string().trim().min(1).max(60),
  }),
  stats: z.array(statItemSchema).min(1).max(8),
  social: z.object({
    discord: z.string().trim().url("กรุณาใส่ลิงก์ Discord ที่ถูกต้อง"),
    youtube: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || /^https?:\/\//i.test(val),
        "กรุณาใส่ลิงก์ช่อง YouTube ที่ถูกต้อง (ขึ้นต้นด้วย https://)"
      )
      .optional(),
  }),
  footer: z.object({
    tagline: z.string().trim().min(1).max(300),
    copyright: z.string().trim().min(1).max(150),
  }),
});

export type SiteSettingsFormInput = z.infer<typeof siteSettingsFormSchema>;

export const homeStatsOnlySchema = z.array(statItemSchema).min(1).max(8);
export type HomeStatsOnlyInput = z.infer<typeof homeStatsOnlySchema>;

export const leaderboardEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "กรุณาระบุชื่อลูกค้า/เซิร์ฟเวอร์").max(80),
  type: z.enum(["server", "customer"]).default("server"),
  avatarUrl: urlOrPathSchema.optional(),
  amount: z.number().min(0).max(100000000),
  badge: z.string().trim().max(40).optional(),
  note: z.string().trim().max(160).optional(),
});

export const trustedServerSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "กรุณาระบุชื่อเซิร์ฟเวอร์").max(80),
  logoUrl: urlOrPathSchema.optional(),
  description: z.string().trim().max(200).optional(),
  discordUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\//i.test(val),
      "ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://"
    )
    .optional(),
  totalSpent: z.number().min(0).max(100000000).optional(),
});

export const rankingsFormSchema = z.object({
  leaderboard: z.array(leaderboardEntrySchema).max(50),
  trustedServers: z.array(trustedServerSchema).max(60),
});

export type RankingsFormInput = z.infer<typeof rankingsFormSchema>;

export const promoOptionSchema = z.object({
  id: z.string().min(1),
  code: z.string().trim().max(32).optional(),
  title: z.string().trim().min(1, "กรุณาระบุชื่อโปรโมชั่น").max(120),
  description: z.string().trim().max(400).default(""),
  discountType: z.enum(["percent", "fixed"]).default("percent"),
  discountValue: z.number().min(0).max(10000000),
  minAmount: z.number().min(0).max(10000000).optional(),
  isActive: z.boolean().default(true),
});

export const promotionsFormSchema = z.array(promoOptionSchema).max(50);
export type PromotionsFormInput = z.infer<typeof promotionsFormSchema>;
