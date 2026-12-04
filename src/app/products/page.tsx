import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/data/products";
import { getBundles } from "@/lib/data/bundles";
import { ProductCatalogClient } from "@/components/products/ProductCatalogClient";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "สินค้าทั้งหมด",
  description: `คลังสินค้า Fashion, คอลเลกชัน และ 3D Models สำหรับ FiveM คุณภาพสูงจาก ${siteConfig.name} พร้อมระบบชมโมเดล 3D แบบโต้ตอบ`,
};

export default async function ProductsPage() {
  const [products, categories, bundles] = await Promise.all([
    getProducts(),
    getCategories(),
    getBundles(),
  ]);

  return (
    <ProductCatalogClient
      products={products}
      categories={categories}
      bundles={bundles}
    />
  );
}
