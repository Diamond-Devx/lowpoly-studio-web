import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/server";
import { getLeaderboardEntries, getTrustedServers } from "@/lib/data/site-settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { RankingsManager } from "@/components/admin/RankingsManager";

export const dynamic = "force-dynamic";

export default async function AdminRankingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [leaderboard, trustedServers] = await Promise.all([
    getLeaderboardEntries(),
    getTrustedServers(),
  ]);

  return (
    <AdminShell
      adminEmail={session.email}
      adminDisplayName={session.displayName}
      adminAvatarUrl={session.avatarUrl}
      adminDiscordId={session.discordId}
      canWrite={session.canWrite}
    >
      <RankingsManager
        initialLeaderboard={leaderboard}
        initialTrustedServers={trustedServers}
      />
    </AdminShell>
  );
}
