import { getProducts } from "@/lib/data/products";
import { getSiteSettings, resolveHomeStats } from "@/lib/data/site-settings";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestReleasesSection } from "@/components/home/LatestReleasesSection";
import { RecommendedSection } from "@/components/home/RecommendedSection";
import { CommunityBanner } from "@/components/home/CommunityBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Read all data exclusively through @/lib/data/* functions as required by SPEC
  const [settings, products] = await Promise.all([
    getSiteSettings(),
    getProducts(),
  ]);

  const featuredProduct = products.find((p) => p.is_featured) || products[0] || null;
  const latestReleases = [...products]
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, 3);
  const recommendedProducts = products.filter((p) => p.is_featured).slice(0, 3);
  const homeSettings = {
    ...settings,
    stats: resolveHomeStats(settings.stats, products.length),
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section with 3D Viewer & Animated Stat Counters */}
      <HeroSection settings={homeSettings} featuredProduct={featuredProduct} />

      {/* Latest Releases 3-Card Grid with Ribbons and Price Strips */}
      <LatestReleasesSection products={latestReleases} />

      {/* Recommended Alternating Rows with Big Image and Specs */}
      <RecommendedSection products={recommendedProducts} />

      {/* Community Discord & YouTube CTA Banner */}
      <CommunityBanner youtubeUrl={homeSettings.social.youtube} />
    </div>
  );
}
