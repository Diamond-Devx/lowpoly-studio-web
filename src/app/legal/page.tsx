import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { LegalView } from "@/components/legal/LegalView";

export const metadata: Metadata = {
  title: "เงื่อนไข & นโยบาย",
  description:
    "กฎการใช้งานสินค้า (Terms of Use) ของ Lowpoly Studio — ลิขสิทธิ์ ขอบเขตการใช้งาน สิ่งที่ห้ามทำ บทลงโทษ และการซัพพอร์ต",
  openGraph: {
    title: `เงื่อนไข & นโยบาย | ${siteConfig.name}`,
    description:
      "กฎการใช้งานสินค้า (Terms of Use) สำหรับ FiveM Fashion Assets ของ Lowpoly Studio",
  },
};

export default function LegalPage() {
  return <LegalView />;
}
