import type { Metadata } from "next";
import { SupportView } from "@/components/support/SupportView";

export const metadata: Metadata = {
  title: "ช่วยเหลือ (Support)",
  description: "ศูนย์ช่วยเหลือและติดต่อทีมงาน Lowpoly Studio สำหรับสินค้าและโมเดล 3D FiveM",
};

export default function SupportPage() {
  return <SupportView />;
}
