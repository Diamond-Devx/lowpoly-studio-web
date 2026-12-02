# SPEC.md — FiveM Fashion Prop 3D Showcase

> Read this file fully before doing anything. Work ONE PHASE at a time. After each phase, stop, summarize what you built, list how to run/test it, and wait for my approval before starting the next phase.

## 1. Project goal

A website that showcases 3D models of **FiveM fashion props** I made (hats, glasses, masks, bags, necklaces, watches, outfits, etc.). It is a **showcase only** (no cart, no checkout, no customer login). Each product has a "Contact / Discord" button. The main selling point of the site is **smooth, polished animation**: popups, overlays, and an interactive 3D viewer.

- Brand name: **Lowpoly Studio** (keep in ONE config file `src/config/site.ts` so it is easy to change; also holds Discord URL, tagline, nav links)
- Language of UI: **Thai** (headings can mix English like the reference sites)
- Project folder: `C:\Users\piyap\OneDrive\Documents\WebFMbyDiamond`
  - NOTE: this is inside OneDrive. Do not worry about it, but add `node_modules` and `.next` to `.gitignore`, and tell me at the end of Phase 1 if I should move the project outside OneDrive.

## 2. Reference (layout only, do NOT copy their assets/text)

xcore-fivem.com structure:
- Top navbar: logo left, links center (Main / Products / Terms & Privacy / Discord), button right.
- Hero: huge title with accent-colored brand word, one-line subtitle, "Browse products" pill button, then 4 animated stat counters.
- "Latest releases": 3 rounded cards; each has image, title, and a bottom price-bar strip (category left, value right), diagonal ribbon top-right.
- "Recommended": alternating left/right rows (big image + category label + title + "View product →").
- Product detail: breadcrumb, large media left, info panel right (3 highlight rows + primary button), details list, screenshots grid 3x2, footer with social icons.

## 3. Tech stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Animation: `motion` (Framer Motion) for popups/transitions/scroll; CSS for micro-interactions
- 3D: `@google/model-viewer` (client-side only, dynamic import, never SSR)
- Backend: Supabase (free tier), `@supabase/supabase-js`
- Icons: `lucide-react`
- Font: `Prompt` (Thai + Latin) via `next/font/google`
- Package manager: npm

## 4. Design system

Theme: **dark blue / black / white**.

| Token | Value |
|---|---|
| bg | `#05080f` |
| surface | `#0b1220` |
| surface-2 | `#101a2e` |
| border | `rgba(255,255,255,0.08)` |
| accent (blue) | `#3b9eff` |
| accent-glow | `rgba(59,158,255,0.35)` |
| text | `#ffffff` |
| text-muted | `#8b9bb4` |

- Background: dark gradient with a soft blue radial glow behind the hero and a very faint grid pattern.
- Cards: large radius (20–24px), translucent surface, 1px border, subtle inner shadow.
- Define colors as CSS variables / Tailwind theme tokens. No hard-coded hex inside components.
- Fully responsive (mobile first). Respect `prefers-reduced-motion` (disable heavy motion, keep fades).

## 5. Pages

1. `/` Home: Navbar, Hero (with floating rotating 3D model from the featured product), animated stats, Latest releases (3 cards), Recommended (alternating rows), Footer.
2. `/products` Catalog: search box, category chips, ped gender filter (All / Male / Female), sort (newest / name), card grid.
3. `/products/[slug]` Detail page (also reachable as popup, see section 6). Direct link must work.
4. `/collections` Bundles (e.g. "Street Pack") — simple grid of bundle cards.
5. `/legal` Terms & Privacy (placeholder text).
6. `/admin` Hidden admin (Phase 4 only).

## 6. Animation requirements (HIGHEST PRIORITY)

**A. Product popup / overlay**
- Clicking a product card opens a full-screen **modal** using a shared-element (layout) transition: the card image expands from its position into the modal.
- Backdrop: dark overlay with blur fading in.
- Modal layout: 3D viewer on the left, info on the right. Info lines slide/fade in with a stagger.
- Prev / Next arrows switch products inside the modal without closing (crossfade + slide).
- Close with Esc, X button, or click outside; animate out in reverse. Lock body scroll while open.
- URL updates to `/products/[slug]` when open (shallow routing / intercepting route) so it is shareable; refresh loads the full detail page.
- Focus trap + `aria-modal` for accessibility.

**B. 3D showcase**
- Model auto-rotates slowly; pauses on user interaction; resumes after ~3s idle.
- Soft studio lighting, ground shadow, and a glowing circular "pedestal" under the model.
- Toolbar inside viewer: Reset view, Auto-rotate toggle, Fullscreen, and (if feasible) color/variant swatches.
- Loading state: skeleton + progress bar while the GLB loads; then fade/scale the model in.
- Card thumbnails are **static images**. Load the real 3D model ONLY when the modal/detail opens (performance).

**C. Site-wide**
- Scroll-reveal for sections/cards (fade + rise, stagger).
- Stat counters count up from 0 when scrolled into view.
- Card hover: lift, blue glow border, image zoom ~1.05.
- Page transitions: short fade/slide.
- Cursor-follow soft blue glow on the background (desktop only).
- Buttons: subtle press/hover animation.

## 7. Data model (Supabase — Phase 2)

```sql
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  sort_order int default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  category_id uuid references categories(id),
  ped_gender text check (ped_gender in ('male','female','both')) default 'both',
  item_type text check (item_type in ('prop','drawable')) default 'prop',
  polycount int,
  texture_count int,
  price numeric,
  model_url text,        -- .glb
  thumbnail_url text,    -- .webp
  is_featured boolean default false,
  is_published boolean default true,
  created_at timestamptz default now()
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  url text not null,
  sort_order int default 0
);

create table tags (id uuid primary key default gen_random_uuid(), name text unique not null);
create table product_tags (
  product_id uuid references products(id) on delete cascade,
  tag_id uuid references tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

create table bundles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  cover_url text
);
create table bundle_items (
  bundle_id uuid references bundles(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  primary key (bundle_id, product_id)
);
```

```sql
-- Admin allowlist (users are created manually in Supabase Auth dashboard; public sign-up is DISABLED)
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Editable front-page content (single row per key, value is JSON)
create table site_settings (
  key text primary key,          -- e.g. 'hero', 'stats', 'social', 'footer', 'seo'
  value jsonb not null,
  updated_at timestamptz default now()
);
```

- Helper: `create function is_admin() returns boolean as $$ select exists (select 1 from admins where user_id = auth.uid()) $$ language sql security definer stable;`
- Enable RLS on all tables. Public: `select` only (products only where `is_published = true`; `site_settings` readable by all). Writes (insert/update/delete) on every table AND on Storage buckets: only when `is_admin()` is true.
- Storage buckets: `models` and `images` (public read). Free-tier limits apply: keep each GLB small (target 1–5 MB, Draco/meshopt compressed) and images WebP. Show a clear error if a file is too large.
- Use only the **anon key** in the browser. NEVER put the service-role key in client code or commit it.
- Env vars in `.env.local` (git-ignored). Provide `.env.example`:
  `NEXT_PUBLIC_SUPABASE_URL=` and `NEXT_PUBLIC_SUPABASE_ANON_KEY=`.
- Free-tier projects pause after about a week of inactivity: add a note in README on how to keep it alive.

## 8. Phases

**Phase 1 — Foundation + Home (mock data only)**
Project setup, Tailwind theme tokens, Prompt font, `site.ts` config, Navbar, Footer, Home page with all animations from 6C, and mock product data in `src/data/mock.ts` (6 products with placeholder images). Hero shows a placeholder rotating 3D model (use any free sample GLB checked into `/public/models/`, or a CSS placeholder if none).
IMPORTANT: components must NEVER import mock data directly. Read all data (products, categories, site settings like hero text/stats/links) through functions in `src/lib/data/*.ts` (e.g. `getProducts()`, `getSiteSettings()`), so Phase 2 can swap mock for Supabase and Phase 4 admin edits flow through with no component changes.

**Phase 2 — Supabase + Catalog**
Create SQL migration file, seed script, Supabase client, replace mock data with queries, build `/products` with search/filter/sort.

**Phase 3 — Popup + 3D viewer**
Everything in 6A and 6B, plus the `/products/[slug]` detail page (breadcrumb, spec panel, details list, screenshots grid).

**Phase 4 — Admin backend + Bundles** (see section 10 for full requirements)
Full admin panel at `/admin` so I can add/edit/delete products, upload GLB + images, and edit front-page content, with changes visible on the live site within seconds. Also `/collections` and bundle management.

**Phase 5 — Polish + Deploy**
SEO (metadata, OG images), performance pass (lazy loading, image sizes), Lighthouse check, accessibility pass, README with deploy steps for Vercel or Cloudflare Pages.

## 10. Admin backend (Phase 4) — full requirements

**Goal:** I log in as admin and manage the whole site from the browser. No code edits or redeploys needed for day-to-day updates (new 3D model, new image, new text).

**Auth**
- Supabase Auth, email + password. Public sign-up disabled. I create my admin user manually in the Supabase dashboard and add its id to the `admins` table (document the exact steps in README).
- `/admin/login` page (same blue/black/white theme, animated). Session via `@supabase/ssr` cookies.
- Protect ALL `/admin/*` routes with middleware AND re-check `is_admin()` server-side in every server action / route handler. Never rely on hiding the UI only.
- Logout button. Basic login rate-limit message on repeated failures.

**Admin sections**
1. **Dashboard:** counts (products, published, drafts, bundles), recent items.
2. **Products:** table with search, publish/unpublish toggle, featured toggle, edit, delete (with confirm).
   - Create/Edit form: name, slug (auto from name, editable), description, category, ped gender, item type, polycount, texture count, price (optional), tags, featured, published.
   - **GLB upload** (drag & drop) with progress bar, size/type validation (`.glb` only, warn above ~5 MB, hard limit per Supabase free tier), and a **live 3D preview** of the uploaded file before saving.
   - **Thumbnail + gallery images upload**: drag & drop, reorder (drag), delete, auto-convert/resize to WebP in the browser before upload.
   - Replace-file support: uploading a new GLB/image replaces the old one and deletes the old storage object.
3. **Categories:** add / rename / reorder / delete.
4. **Bundles (Collections):** create bundle, cover image, pick products.
5. **Site content (front-page editor):** edit the `site_settings` rows through forms: hero title + accent word + subtitle + button text, stat counters (label + value), featured/recommended picks, Discord / YouTube links, footer text, SEO title/description, Terms & Privacy text. Show a **live preview** or "View site" button.

**Make changes show up immediately**
- Public pages read from Supabase on the server. After every admin save/upload/delete, call `revalidatePath` / `revalidateTag` for the affected pages (home, catalog, detail, collections) so visitors see updates within seconds without a redeploy.
- Admin UI uses optimistic updates + toast notifications (animated) for success/error.

**Admin UX (keep the animation quality)**
- Same design system and motion style as the public site: animated sidebar, modal editors, drag-and-drop zones, upload progress, skeleton loaders, toasts.
- Desktop-first but usable on mobile.

**Safety**
- All writes go through server actions with input validation (zod). Sanitize any text that is rendered as HTML.
- Storage: bucket policies allow public read, admin-only write/delete.
- Service-role key (if ever needed) lives ONLY in server env vars, never in client bundles.

## 9. Rules for the agent

- Do only the current phase. Do not scaffold future phases.
- Small, readable components. TypeScript strict. No `any` unless justified.
- No secrets in code. Never commit `.env.local`.
- After each phase: (1) list files created/changed, (2) give the exact commands to run (`npm install`, `npm run dev`), (3) give a short test checklist, (4) list anything I must do manually (accounts, keys, uploads).
- If something is ambiguous, make a sensible choice, state it in one line, and continue; only stop to ask if blocked.
