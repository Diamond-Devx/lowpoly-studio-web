import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { getLeaderboardEntries, getTrustedServers } from "@/lib/data/site-settings";
import { RankingsAndServersSection } from "@/components/home/RankingsAndServersSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "จัดอันดับ & เซิร์ฟเวอร์ที่ไว้วางใจ",
  description:
    "อันดับลูกค้าและเซิร์ฟเวอร์ FiveM ที่สนับสนุน Lowpoly Studio มากที่สุด พร้อมรายชื่อเซิร์ฟเวอร์ที่ไว้วางใจ",
};

export default async function LeaderboardPage() {
  const [leaderboard, trustedServers] = await Promise.all([
    getLeaderboardEntries(),
    getTrustedServers(),
  ]);

  return (
    <div className="relative pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับสู่หน้าแรก</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
          <Trophy className="w-3.5 h-3.5" />
          <span>HALL OF FAME · TRUSTED SERVERS</span>
        </span>
      </div>

      <RankingsAndServersSection
        leaderboard={leaderboard}
        trustedServers={trustedServers}
        compact={false}
      />
    </div>
  );
}
