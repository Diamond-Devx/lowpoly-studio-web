import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getAllChatThreads } from "@/lib/chat/store";
import { getAllProductsAdmin } from "@/lib/data/products";
import { getAllBundlesAdmin } from "@/lib/data/bundles";
import { getPromoOptions } from "@/lib/data/site-settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminChatManager } from "@/components/admin/AdminChatManager";

export const dynamic = "force-dynamic";

export default async function AdminChatPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [threads, products, bundles, promotions] = await Promise.all([
    getAllChatThreads(),
    getAllProductsAdmin(),
    getAllBundlesAdmin(),
    getPromoOptions(),
  ]);

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <AdminChatManager
        initialThreads={threads}
        storeProducts={products}
        storeBundles={bundles}
        promotions={promotions}
      />
    </AdminShell>
  );
}
