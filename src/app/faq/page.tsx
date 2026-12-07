import type { Metadata } from "next";
import { FaqView } from "@/components/faq/FaqView";

export const metadata: Metadata = {
  title: "คำถามที่พบบ่อย (FAQ)",
  description:
    "คำถามที่พบบ่อยเกี่ยวกับ Lowpoly Studio การติดตั้งใน FiveM ลิขสิทธิ์ และใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)",
};

export default function FaqPage() {
  return <FaqView />;
}
