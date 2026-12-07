import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getPromoOptions } from "@/lib/data/site-settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { PromotionsManager } from "@/components/admin/PromotionsManager";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const promotions = await getPromoOptions();

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <PromotionsManager initialPromotions={promotions} />
    </AdminShell>
  );
}
