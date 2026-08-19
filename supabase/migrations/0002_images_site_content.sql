-- Bloom by Bitisha — admin-managed images + site content
-- Run after 0001_init.sql (in the Supabase SQL editor or via the CLI).

-- ---------- products: track the Cloudinary asset ----------
alter table public.products
  add column if not exists cloudinary_public_id text;

-- ---------- categories: own image + Cloudinary asset ----------
alter table public.categories
  add column if not exists image_url text,
  add column if not exists cloudinary_public_id text;

-- ---------- site_content: editable website images ----------
-- key is unique; possible keys:
--   hero_main_image, hero_secondary_image_1, hero_secondary_image_2, brand_story_image
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  image_url text,
  cloudinary_public_id text,
  text_value text,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- everyone can read site content, only admins can change it
create policy "site content is public to read"
  on public.site_content for select
  using (true);

create policy "admins can insert site content"
  on public.site_content for insert
  with check (public.is_admin());

create policy "admins can update site content"
  on public.site_content for update
  using (public.is_admin());

create policy "admins can delete site content"
  on public.site_content for delete
  using (public.is_admin());