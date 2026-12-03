import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getAllCategoriesAdmin, getAllProductsAdmin } from "@/lib/data/products";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsManager } from "@/components/admin/ProductsManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [products, categories] = await Promise.all([
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
  ]);

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <ProductsManager initialProducts={products} categories={categories} />
    </AdminShell>
  );
}
