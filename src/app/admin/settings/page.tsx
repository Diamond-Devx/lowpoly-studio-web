import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getProducts } from "@/lib/data/products";
import { getBundles } from "@/lib/data/bundles";
import {
  computeStorePolycountSummary,
  getSiteSettings,
  getTrustedServers,
  resolveHomeStats,
} from "@/lib/data/site-settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";
import { Product } from "@/types/product";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [settings, products, bundles, trustedServers] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getBundles(),
    getTrustedServers(),
  ]);

  const uniqueProducts = new Map<string, Product>();
  const uniqueModelIds = new Set<string>();
  for (const p of products) {
    uniqueProducts.set(p.id, p);
    if (p.model_url?.trim()) uniqueModelIds.add(p.id);
  }
  for (const b of bundles) {
    for (const p of b.products || []) {
      uniqueProducts.set(p.id, p);
      if (p.model_url?.trim()) uniqueModelIds.add(p.id);
    }
  }

  const totalModelCount = uniqueModelIds.size > 0 ? uniqueModelIds.size : products.length;
  const polycountSummary = computeStorePolycountSummary(Array.from(uniqueProducts.values()));

  const syncedSettings = {
    ...settings,
    stats: resolveHomeStats(settings.stats, totalModelCount, {
      polycountSummary,
      trustedServerCount: trustedServers.length,
    }),
  };

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <SiteSettingsManager
        initialSettings={syncedSettings}
        totalModelCount={totalModelCount}
        polycountSummary={polycountSummary}
        trustedServerCount={trustedServers.length}
      />
    </AdminShell>
  );
}
