import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { PriceMode } from "@/types/product";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price?: number, priceMode?: PriceMode): string {
  if (priceMode === "contact") return "ติดต่อสอบถามราคา";
  if (priceMode === "free") return "ฟรี";
  if (priceMode === "buy") {
    if (price !== undefined && price !== null && price > 0) {
      return `฿${price.toLocaleString("th-TH")}`;
    }
    return "Buy";
  }
  if (price === undefined || price === null) return "ติดต่อสอบถามราคา";
  if (price === 0) return "ฟรี";
  return `฿${price.toLocaleString("th-TH")}`;
}
