import type { Metadata } from "next";
import { getBundles } from "@/lib/data/bundles";
import { CollectionsClient } from "@/components/collections/CollectionsClient";
import { siteConfig } from "@/config/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "คอลเลกชัน (Bundles)",
  description: `รวมชุดแพ็กโมเดล 3D Fashion Props สุดคุ้มสำหรับเซิร์ฟเวอร์ FiveM จาก ${siteConfig.name}`,
};

export default async function CollectionsPage() {
  const bundles = await getBundles();
  return <CollectionsClient bundles={bundles} />;
}
