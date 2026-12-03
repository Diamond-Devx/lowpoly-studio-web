import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getProducts } from "@/lib/data/products";
import { getSiteSettings, resolveHomeStats } from "@/lib/data/site-settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [settings, products] = await Promise.all([
    getSiteSettings(),
    getProducts(),
  ]);

  const syncedSettings = {
    ...settings,
    stats: resolveHomeStats(settings.stats, products.length),
  };

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <SiteSettingsManager initialSettings={syncedSettings} />
    </AdminShell>
  );
}
