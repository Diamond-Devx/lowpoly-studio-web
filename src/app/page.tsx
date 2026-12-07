import { getHomePageData } from "@/lib/data/home";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestReleasesSection } from "@/components/home/LatestReleasesSection";
import { RecommendedSection } from "@/components/home/RecommendedSection";
import { RankingsAndServersSection } from "@/components/home/RankingsAndServersSection";
import { CommunityBanner } from "@/components/home/CommunityBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Read all data exclusively through @/lib/data/* functions as required by SPEC
  const {
    settings: homeSettings,
    featuredProduct,
    showcaseProducts,
    latestReleases,
    recommendedItems,
    totalModelCount,
    polycountSummary,
    leaderboard,
    trustedServers,
  } = await getHomePageData();

  return (
    <div className="flex flex-col">
      {/* Hero Section with 3D Viewer & Animated Stat Counters */}
      <HeroSection
        settings={homeSettings}
        featuredProduct={featuredProduct}
        showcaseProducts={showcaseProducts}
        totalModelCount={totalModelCount}
        polycountSummary={polycountSummary}
        trustedServerCount={trustedServers.length}
      />

      {/* Latest Releases Grid with Ribbons, 3D Quick-View, and Price Strips */}
      <LatestReleasesSection products={latestReleases} />

      {/* Recommended Alternating Rows (Collections & Featured Products) */}
      <RecommendedSection items={recommendedItems} />

      {/* Top Customers / Servers & Trusted FiveM Servers Showcase */}
      <RankingsAndServersSection
        leaderboard={leaderboard}
        trustedServers={trustedServers}
        compact
      />

      {/* Community Discord & YouTube CTA Banner */}
      <CommunityBanner youtubeUrl={homeSettings.social.youtube} />
    </div>
  );
}
