import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * Collections have been unified directly into `/products` ("สินค้าทั้งหมด").
 * Individual collection detail pages continue to live at `/collections/[slug]`.
 */
export default function CollectionsRedirectPage() {
  redirect("/products");
}
