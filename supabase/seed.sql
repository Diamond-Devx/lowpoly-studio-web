-- ============================================================================
-- Lowpoly Studio — Starter Seed Data
-- Run AFTER 001_initial_schema.sql in Supabase SQL Editor.
-- Safe to re-run (uses ON CONFLICT DO NOTHING).
-- ============================================================================

-- 1. Categories
insert into public.categories (name, slug, sort_order) values
  ('Fashion', 'fashion', 1),
  ('Models', 'models', 2)
on conflict (slug) do nothing;

-- 2. Initial Showcase Products (using local preview paths; replace via /admin anytime)
insert into public.products (
  slug, name, description, category_id, ped_gender, item_type,
  polycount, texture_count, price, badge, model_url, thumbnail_url, group_image_url,
  is_featured, is_published
)
select
  'voxel-alien-companion',
  'Voxel Alien Companion',
  'พร็อพเอเลี่ยนสีเขียวสุดน่ารักสไตล์ Voxel / ตัวต่อบล็อก พร้อมหนวดเหลืองคู่และเอฟเฟกต์ดาว-หัวใจลอยรอบตัว ดีเทลปุ่มตัวต่อคมชัด เหมาะสำหรับติดไหล่หรือถือเป็นมาสคอตในเซิร์ฟเวอร์ FiveM น้ำหนักเบา ลื่นไม่ลด FPS',
  c.id, 'both', 'prop', 1284, 1, 420, 'NEW',
  '/models/Alien.glb', '/images/Alien01.jpg', '/images/AlienG01.jpg',
  true, true
from public.categories c where c.slug = 'models'
on conflict (slug) do nothing;

insert into public.products (
  slug, name, description, category_id, ped_gender, item_type,
  polycount, texture_count, price, badge, model_url, thumbnail_url, group_image_url,
  is_featured, is_published
)
select
  'voxel-duck-companion',
  'Voxel Duck Companion',
  'พร็อพเป็ดน้อยสไตล์ Voxel / ตัวต่อบล็อกสุดน่ารัก ดีไซน์เอกลักษณ์พร้อมดีเทลปุ่มตัวต่อรอบตัว เหมาะสำหรับติดไหล่หรือถือโชว์ในเซิร์ฟเวอร์ FiveM น้ำหนักเบา ไม่กินสเปก',
  c.id, 'both', 'prop', 684, 1, 390, 'NEW',
  '/models/Duck.glb', '/images/Duck01.jpg', '/images/DuckG01.jpg',
  true, true
from public.categories c where c.slug = 'models'
on conflict (slug) do nothing;

-- 3. Sample Bundle
insert into public.bundles (slug, name, description, cover_url, price, is_published)
values (
  'voxel-companion-pack',
  'Voxel Companion Pack',
  'แพ็กคู่มาสคอต Voxel สุดน่ารัก (Alien + Duck) ประหยัดกว่าซื้อแยก พร้อมไฟล์พร้อมลงเซิร์ฟเวอร์ FiveM ทันที',
  '/images/AlienG01.jpg',
  690,
  true
)
on conflict (slug) do nothing;

insert into public.bundle_items (bundle_id, product_id)
select b.id, p.id
from public.bundles b
join public.products p on p.slug in ('voxel-alien-companion', 'voxel-duck-companion')
where b.slug = 'voxel-companion-pack'
on conflict do nothing;

-- 4. Default Front-Page Settings
insert into public.site_settings (key, value) values
(
  'hero',
  '{
    "badgeText": "FIVEM EXCLUSIVE",
    "titlePrefix": "FIVEM",
    "brandWord": "LOWPOLY",
    "titleSuffix": "STUDIO SHOWCASE",
    "subtitle": "ยกระดับเซิร์ฟเวอร์ของคุณด้วย 3D Fashion Props และเครื่องประดับ FiveM คุณภาพสูง สวย คม ชัด ไม่กินสเปก พร้อมให้คุณสัมผัสในรูปแบบ 3D แบบเรียลไทม์",
    "ctaButtonText": "สำรวจสินค้าทั้งหมด",
    "discordButtonText": "ติดต่อเราทาง Discord"
  }'::jsonb
),
(
  'stats',
  '[
    {"id": "stat-1", "label": "โมเดล 3D คุณภาพสูง", "value": 0, "suffix": ""},
    {"id": "stat-2", "label": "เซิร์ฟเวอร์ที่ไว้วางใจ", "value": 0, "suffix": ""},
    {"id": "stat-3", "label": "Polycount เฉลี่ยต่ำกว่า", "value": 0, "prefix": ""},
    {"id": "stat-4", "label": "คะแนนความพึงพอใจ", "value": 0, "suffix": "%"}
  ]'::jsonb
),
(
  'social',
  '{
    "discord": "https://discord.gg/dYxYVPCF8W",
    "youtube": "https://youtube.com/@lowpolystudio"
  }'::jsonb
),
(
  'footer',
  '{
    "tagline": "โมเดล 3D คุณภาพสูง ปรับแต่งและทดสอบสำหรับ FiveM โดยเฉพาะ พร้อมใช้งานทันที",
    "copyright": "© 2026 Lowpoly Studio. All rights reserved."
  }'::jsonb
)
on conflict (key) do nothing;
