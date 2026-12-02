-- ============================================================================
-- Lowpoly Studio — Initial Supabase Schema, RLS Policies & Storage Buckets
-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- ============================================================================

-- 1. Core Tables
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  ped_gender text not null check (ped_gender in ('male', 'female', 'both')) default 'both',
  item_type text not null check (item_type in ('prop', 'drawable')) default 'prop',
  polycount int,
  texture_count int,
  price numeric,
  badge text,
  model_url text,
  thumbnail_url text not null default '',
  group_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  kind text not null check (kind in ('standalone', 'group', 'gallery')) default 'gallery',
  label text,
  sort_order int not null default 0
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text unique not null
);

create table if not exists public.product_tags (
  product_id uuid not null references public.products(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

create table if not exists public.bundles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  cover_url text,
  price numeric,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bundle_items (
  bundle_id uuid not null references public.bundles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  primary key (bundle_id, product_id)
);

-- Admin allowlist (create admin users manually in Supabase Auth dashboard; disable public sign-up)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Editable front-page content (single row per key, JSONB value)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_published_created on public.products(is_published, created_at desc);
create index if not exists idx_product_images_product on public.product_images(product_id, sort_order);

-- 2. Admin Helper Function (SECURITY DEFINER so RLS checks work cleanly)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

-- 3. Enable Row Level Security on ALL tables
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.tags enable row level security;
alter table public.product_tags enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;

-- 4. RLS Policies
-- Categories: public read, admin write
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- Products: public reads published only; admin reads/writes everything
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (is_published = true or public.is_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- Product Images: public reads images of published products; admin writes
drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read" on public.product_images
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and (p.is_published = true or public.is_admin())
    )
  );

drop policy if exists "product_images_admin_write" on public.product_images;
create policy "product_images_admin_write" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

-- Tags & Product Tags
drop policy if exists "tags_public_read" on public.tags;
create policy "tags_public_read" on public.tags
  for select using (true);

drop policy if exists "tags_admin_write" on public.tags;
create policy "tags_admin_write" on public.tags
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "product_tags_public_read" on public.product_tags;
create policy "product_tags_public_read" on public.product_tags
  for select using (true);

drop policy if exists "product_tags_admin_write" on public.product_tags;
create policy "product_tags_admin_write" on public.product_tags
  for all using (public.is_admin()) with check (public.is_admin());

-- Bundles & Bundle Items
drop policy if exists "bundles_public_read" on public.bundles;
create policy "bundles_public_read" on public.bundles
  for select using (is_published = true or public.is_admin());

drop policy if exists "bundles_admin_write" on public.bundles;
create policy "bundles_admin_write" on public.bundles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "bundle_items_public_read" on public.bundle_items;
create policy "bundle_items_public_read" on public.bundle_items
  for select using (true);

drop policy if exists "bundle_items_admin_write" on public.bundle_items;
create policy "bundle_items_admin_write" on public.bundle_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Admins table: users can only read their own row to check admin status
drop policy if exists "admins_self_read" on public.admins;
create policy "admins_self_read" on public.admins
  for select using (user_id = auth.uid());

-- Site settings: public read, admin write
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings
  for select using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- 5. Storage Buckets (`models` and `images`, public read, admin-only write/delete)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('models', 'models', true, 52428800, array['model/gltf-binary', 'application/octet-stream']),
  ('images', 'images', true, 10485760, array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "storage_public_read" on storage.objects;
create policy "storage_public_read" on storage.objects
  for select using (bucket_id in ('models', 'images'));

drop policy if exists "storage_admin_insert" on storage.objects;
create policy "storage_admin_insert" on storage.objects
  for insert with check (bucket_id in ('models', 'images') and public.is_admin());

drop policy if exists "storage_admin_update" on storage.objects;
create policy "storage_admin_update" on storage.objects
  for update using (bucket_id in ('models', 'images') and public.is_admin())
  with check (bucket_id in ('models', 'images') and public.is_admin());

drop policy if exists "storage_admin_delete" on storage.objects;
create policy "storage_admin_delete" on storage.objects
  for delete using (bucket_id in ('models', 'images') and public.is_admin());
