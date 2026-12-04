const resolvedSiteUrl = (() => {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "https://lowpolystudio.com";
  const withProtocol = raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
})();

export const siteConfig = {
  name: "Lowpoly Studio",
  shortName: "LP",
  brandWord: "Lowpoly",
  ownerName: "Lowpoly Studio",
  contactEmail: "contact@lowpolystudio.com",
  tagline: "High Quality FiveM Fashion Props & 3D Accessories",
  description: "ศูนย์รวมโมเดล 3D Fashion Props และเครื่องแต่งกาย FiveM คุณภาพสูง อัปเดตใหม่ล่าสุด ออกแบบมาเพื่อให้เซิร์ฟเวอร์ของคุณโดดเด่นไม่ซ้ำใคร",
  url: resolvedSiteUrl,
  discordUrl: "https://discord.gg/dYxYVPCF8W",
  youtubeUrl: "https://www.youtube.com/@lowpolystudio_fivem",
  navLinks: [
    { label: "หน้าแรก", href: "/" },
    { label: "สินค้าทั้งหมด", href: "/products" },
    { label: "เงื่อนไข & นโยบาย", href: "/legal" },
  ],
  social: {
    discord: "https://discord.gg/dYxYVPCF8W",
    youtube: "https://www.youtube.com/@lowpolystudio_fivem",
  },
  footer: {
    text: "โมเดล 3D คุณภาพสูง ปรับแต่งและทดสอบสำหรับ FiveM โดยเฉพาะ พร้อมใช้งานทันที",
    copyright: `© ${new Date().getFullYear()} Lowpoly Studio. All rights reserved.`,
  },
  // TODO: In Phase 4, the watermark must also be burned into uploaded images (canvas) at upload time.
  watermark: {
    enabled: true,
    text: "LOWPOLY STUDIO",
    logoPath: "/logo-64.png",
    badgeOpacity: 0.4, // ~35-45% opacity
    tileOpacity: 0.05, // ~4-6% opacity
    position: "bottom-right" as "bottom-right" | "bottom-left" | "top-right" | "top-left",
  },
};

export type SiteConfig = typeof siteConfig;
