# Lowpoly Studio Web Storefront

A dark-themed, high-performance 3D storefront and Admin CMS built for showcasing FiveM 3D fashion props and lowpoly assets with real-time interactive WebGL previews, dual-image (`01` / `G01`) hover crossfades, multi-language support (TH / EN / RU), and Discord OAuth2 visitor login.

- **Live :** [https://lowpoly-studio.lowpoly-studio.workers.dev/](https://lowpoly-studio.lowpoly-studio.workers.dev/)
- **QA Documentation (Test Cases, Bug Report & Retest):** [Test Cases - WebFMbyDiamond](https://docs.google.com/spreadsheets/d/1NhbWDwFJIh0IkQVVkFldY7I2vt3zqJ2JSEyshtS5jOQ/edit?usp=sharing)
- **Auto-Testcase :**
[Report](https://docs.google.com/document/d/1NpPePrj9hv_pyivdQN5cFDdPcaX1R2Ip/edit?usp=sharing&ouid=110284885629092927895&rtpof=true&sd=true)

---

## Key Features

- **Interactive 3D Model Showcase:** Client-only `@google/model-viewer` integration with Draco-compressed `.glb` previews, studio lighting presets, auto-rotate idle resume, fullscreen view, and multi-angle camera presets (`Front`, `Side`, `Back`, `Top 3/4`, `Close-up`) on product detail pages.
- **Smart Catalog & Filtering:** Live search across product names, categories, tags, and meaningful multi-character keywords (with symbol/single-character noise filtering), category chips (`Fashion` / `Models`), and sorting.
- **Quick-View Modal & Deep Product Detail Page:** Shared-element Framer Motion 3D Quick-View modal with keyboard navigation (`←` / `→` / `Esc`), paired with a full detail page featuring FiveM stream formats (`.ydr` / `.ytd`), live `.glb` preview size, FiveM polycount performance meter, 4-step installation guide with copyable `server.cfg` snippet, lightbox gallery, and FAQ.
- **Category-Aware Metadata:** Automatically hides character gender badges on 3D Assets/Models while retaining them for wearable Fashion items.
- **Flexible Pricing Modes (`Buy` / `Contact for Price` / `Free`):** Configurable per-product and per-collection pricing modes displaying either fixed prices with a `Buy` badge, `ติดต่อสอบถามราคา` (Contact for Price), or `Free` across storefront cards, Quick-View, and detail pages.
- **Full Storefront Navigation & Pages:** Dedicated pages for **Home (`/`)**, **All Products (`/products`)**, **Rankings & Trusted Servers (`/leaderboard`)**, **FAQ (`/faq` — including Company Receipt BETA info)**, **Terms of Service (`/legal`)**, **Top Up — Coming Soon (`/topup`)**, and **Support Center (`/support`)**.
- **Homepage Inline Stats & Store Polycount Calculator:** Admin quick-editor directly on the homepage (and `/admin/settings`) to calculate average/max Polycount from store products, toggle stat visibility, and add/remove stat cards.
- **Top Spenders Leaderboard & Trusted FiveM Servers:** Homepage bottom showcase + `/leaderboard` page, fully editable from `/admin/rankings` (with avatar/logo upload, spending amounts, badges, and server links).
- **Live Chat (Beta) with Reply Popup Alerts & In-Chat Quotations:** Customer `LiveChatWidget` with background reply polling, animated notification popups, unread badges, and sound chimes; paired with `/admin/chat` Quotation Builder (pick store products/bundles + discounts/promotions managed in `/admin/promotions`) and printable PDF quotation cards.
- **Supabase Backend & Admin CMS (`/admin`):** Full CRUD for products, categories, bundles (`/collections`), live chat & quotations (`/admin/chat`), promotions (`/admin/promotions`), rankings & trusted servers (`/admin/rankings`), and site settings with `.glb` upload, live 3D preview, and browser-side WebP conversion + watermark burn-in.
- **Discord OAuth2 & Smart Inquiry:** Signed HttpOnly cookie session login via Discord OAuth2 plus pre-filled product inquiry copy-to-clipboard modal.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js 14 (App Router), React 18, TypeScript 5 (strict) |
| **Styling & Motion** | Tailwind CSS 3, Framer Motion 11, Lucide React, `clsx`, `tailwind-merge` |
| **3D Rendering** | `@google/model-viewer` v4 (WebGL / glTF / Draco) |
| **Database, Auth & Storage** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL + RLS, Zod v4 |
| **Visitor Authentication** | Custom Discord OAuth2 (HMAC-SHA256 signed `HttpOnly` cookies) |
| **Deployment & Edge Runtime** | Cloudflare Workers (`@opennextjs/cloudflare`, `wrangler`), Vercel-compatible |
| **Security & i18n** | Custom CSP & Security Headers (`next.config.mjs`), TH / EN / RU localization |

---

## Recent Release Highlights (`v1.2.0`)

- **Pricing Modes:** Added `ระบุราคา / Buy`, `ติดต่อสอบถามราคา` (Contact for Price), and `Free` modes across Product & Collection editors and storefront views.
- **Navigation & Pages:** Expanded navigation with `/leaderboard`, `/faq` (including **Company Receipt — Experimental / ใบเสร็จรับเงินสำหรับบริษัท (ทดลอง)**), `/topup` (Unavailable / Coming Soon), and `/support`.
- **Homepage Polycount Calculator & Stats Controls:** Added inline Admin stats editor on the homepage with one-click Polycount calculation from store products plus add/show/hide stat toggles.
- **Rankings & Trusted Servers (`/admin/rankings`):** Added Top Customers/Servers leaderboard and Trusted FiveM Servers showcase at the bottom of the homepage and `/leaderboard`, editable with image uploads and spending amounts.
- **Live Chat Quotations, Promotions & Reply Popups:** Fixed Admin chat back navigation (`AdminShell` + back buttons), added customer popup reply notifications & unread badges, built in-chat Quotation Builder selecting store products/collections with discounts, and added `/admin/promotions` CRUD.

> Earlier milestones (`v1.0.0` – `v1.1.3`) are documented in [CHANGELOG.md](./CHANGELOG.md).

---

## Local Development

```bash
npm install
cp .env.example .env.local   # Fill in Supabase & Discord OAuth keys
npm run dev                  # http://localhost:3000
```

### Cloudflare Workers Deploy

```cmd
set CLOUDFLARE_DEPLOY=1
npm run cf:build
npm run cf:deploy
```

> Full environment variables reference is documented in [`.env.example`](./.env.example). Never commit `.env.local` or secret keys.
