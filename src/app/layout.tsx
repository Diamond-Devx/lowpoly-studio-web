import type { Metadata } from "next";
import { Prompt, Rubik } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CursorGlow } from "@/components/ui/CursorGlow";
import { AuthProvider } from "@/context/AuthContext";
import { AdminEditProvider } from "@/context/AdminEditContext";
import { DiscordModalProvider } from "@/context/DiscordModalContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { DiscordModal } from "@/components/ui/DiscordModal";
import { AdminEditBar } from "@/components/admin/AdminEditBar";
import { LiveChatWidget } from "@/components/chat/LiveChatWidget";
import { getSiteSettings } from "@/lib/data/site-settings";

const promptFont = Prompt({
  subsets: ["latin", "thai"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

const rubikFont = Rubik({
  subsets: ["cyrillic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rubik",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — FiveM Fashion Prop 3D Showcase`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: ["Lowpoly Studio", "FiveM", "Props", "Fashion", "3D Models", "GTA V", "Clothing", "Accessories"],
  authors: [{ name: siteConfig.name }],
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo-192.png", sizes: "192x192", type: "image/png" },
      { url: "/logo-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon-32x32.png",
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: "/logo-512.png",
        width: 512,
        height: 512,
        alt: siteConfig.name,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  other: {
    robots: "noai, noimageai",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await getSiteSettings();

  return (
    <html lang="th" className={`${promptFont.variable} ${rubikFont.variable} dark`}>
      <body className="bg-bg text-text antialiased min-h-screen flex flex-col relative selection:bg-accent selection:text-white">
        <LanguageProvider>
          <AuthProvider>
            <AdminEditProvider>
              <DiscordModalProvider>
                {/* Subtle Background Grid Pattern */}
                <div className="fixed inset-0 bg-grid-overlay pointer-events-none z-0 opacity-60" />

                {/* Desktop Interactive Soft Cursor Glow */}
                <CursorGlow />

                {/* Global Navbar */}
                <Navbar />

                {/* Main Content Area */}
                <main className="flex-1 relative z-10">{children}</main>

                {/* Global Footer */}
                <Footer settings={siteSettings} />

                {/* Floating Storefront Admin Edit Dock (Discord Admins Only) */}
                <AdminEditBar />

                {/* Experimental Customer Live Chat Widget (Beta) */}
                <LiveChatWidget />

                {/* Shared Discord Popup Modal Mounted Once */}
                <DiscordModal discordUrl={siteSettings.social.discord} />
              </DiscordModalProvider>
            </AdminEditProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
