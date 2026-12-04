/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

// ==============================================================================
// SUPABASE INTEGRATION (Phase 3):
// Automatically allows your NEXT_PUBLIC_SUPABASE_URL (plus *.supabase.co storage)
// in CSP img-src / connect-src and Next.js Image remotePatterns.
// ==============================================================================
const SUPABASE_ORIGIN = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : "";
  } catch {
    return "";
  }
})();
const SUPABASE_CSP = [SUPABASE_ORIGIN, "https://*.supabase.co"].filter(Boolean).join(" ");

const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' 'unsafe-inline' blob: https://www.gstatic.com https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: blob: https://cdn.discordapp.com https://i.ytimg.com ${SUPABASE_CSP};
  font-src 'self' data: https://fonts.gstatic.com;
  frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  worker-src 'self' blob:;
  child-src 'self' blob:;
  connect-src 'self' data: blob: https://www.gstatic.com https://cdn.jsdelivr.net ${SUPABASE_CSP};
`
  .replace(/\s{2,}/g, " ")
  .trim();

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: cspHeader,
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  // Serve modern AVIF/WebP in production; use unoptimized on Cloudflare Free Workers (images are already pre-compressed WebP/JPG)
  images: {
    unoptimized: process.env.CLOUDFLARE_DEPLOY === "1",
    formats: isProd ? ["image/avif", "image/webp"] : ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
  // Disable production source maps to avoid leaking source code
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
