-- Bloom by Bitisha — initial schema + RLS
-- Run this in the Supabase SQL editor (or via the CLI) to set up the database.

-- ---------- categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subtitle text,
  description text,
  display_order int not null default 1,
  created_at timestamptz not null default now()
);

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete cascade,
  name text not null,
  description text,
  price numeric not null check (price >= 0),
  image_url text not null,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- admins ----------
-- List of emails allowed into /admin.
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
);

-- Helper used by RLS: is the signed-in user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where email = auth.jwt() ->> 'email'
  );
$$;

-- ---------- Row Level Security ----------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.admins enable row level security;

-- categories: everyone can read, only admins can write
create policy "categories are public to read"
  on public.categories for select
  using (true);

create policy "admins can insert categories"
  on public.categories for insert
  with check (public.is_admin());

create policy "admins can update categories"
  on public.categories for update
  using (public.is_admin());

create policy "admins can delete categories"
  on public.categories for delete
  using (public.is_admin());

-- products: everyone can read, only admins can write
create policy "products are public to read"
  on public.products for select
  using (true);

create policy "admins can insert products"
  on public.products for insert
  with check (public.is_admin());

create policy "admins can update products"
  on public.products for update
  using (public.is_admin());

create policy "admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- admins table: readable only by admins (used by the admin app to check your role)
create policy "admins can read admin list"
  on public.admins for select
  using (public.is_admin());