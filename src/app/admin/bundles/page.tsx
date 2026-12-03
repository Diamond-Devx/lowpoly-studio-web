import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getAllBundlesAdmin } from "@/lib/data/bundles";
import { getAllProductsAdmin } from "@/lib/data/products";
import { AdminShell } from "@/components/admin/AdminShell";
import { BundlesManager } from "@/components/admin/BundlesManager";

export const dynamic = "force-dynamic";

export default async function AdminBundlesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [bundles, products] = await Promise.all([
    getAllBundlesAdmin(),
    getAllProductsAdmin(),
  ]);

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <BundlesManager initialBundles={bundles} allProducts={products} />
    </AdminShell>
  );
}
