import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/data/products";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { siteConfig } from "@/config/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "สินค้าทั้งหมด",
  description: `คลังสินค้า Fashion และ 3D Models สำหรับ FiveM คุณภาพสูงจาก ${siteConfig.name} พร้อมระบบชมโมเดล 3D แบบโต้ตอบ`,
};

export default async function ProductsPage() {
  // Always read via @/lib/data/* so Phase 3 Supabase swap needs zero component changes
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return <ProductCatalogClient products={products} categories={categories} />;
}
