import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = {
  title: "เติมเงิน (ยังไม่พร้อมใช้งาน)",
  description: "ระบบเติมเงินอัตโนมัติกำลังอยู่ระหว่างการพัฒนา ยังไม่พร้อมใช้งานในขณะนี้",
};

export default function TopUpPage() {
  return (
    <ComingSoon
      eyebrow="TOP UP · ยังไม่พร้อมใช้งาน"
      title="ระบบเติมเงิน (ยังไม่พร้อมใช้งาน)"
      description="ระบบเติมเงินอัตโนมัติบนหน้าเว็บกำลังอยู่ระหว่างการพัฒนา เพื่อความปลอดภัยสูงสุด ขณะนี้สามารถสั่งซื้อสินค้า ขอใบเสนอราคา และชำระเงินกับแอดมินผ่านแชทหน้าเว็บหรือ Discord ได้ตามปกติครับ"
      backHref="/products"
      backLabel="กลับไปดูสินค้าทั้งหมด"
    />
  );
}
