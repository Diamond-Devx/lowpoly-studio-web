-- ============================================================================
-- Lowpoly Studio — Simplify Categories to Fashion & Models only
-- Safe to run in Supabase SQL Editor on existing databases.
-- ============================================================================

-- 1. Ensure 'Fashion' and 'Models' categories exist
insert into public.categories (name, slug, sort_order) values
  ('Fashion', 'fashion', 1),
  ('Models', 'models', 2)
on conflict (slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order;

-- 2. Reassign existing products from legacy accessory/prop categories
update public.products
set category_id = (select id from public.categories where slug = 'fashion' limit 1)
where category_id in (
  select id from public.categories
  where slug in ('necklaces', 'masks', 'glasses', 'hats', 'bags', 'watches')
);

update public.products
set category_id = (select id from public.categories where slug = 'models' limit 1)
where category_id in (
  select id from public.categories
  where slug in ('props', 'model')
);

-- 3. Remove legacy accessory categories
delete from public.categories
where slug not in ('fashion', 'models');
