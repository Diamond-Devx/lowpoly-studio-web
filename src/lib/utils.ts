import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price?: number): string {
  if (price === undefined || price === null) return "Free";
  if (price === 0) return "Free";
  return `฿${price.toLocaleString("th-TH")}`;
}
