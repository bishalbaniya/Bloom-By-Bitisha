# Supabase setup for Bloom by Bitisha

This folder contains everything needed to set up the database, security and seed data.

## What's here

| File | Purpose |
|------|---------|
| `migrations/0001_init.sql` | Schema (tables), Row Level Security, admin helper |
| `seed.sql` | Three categories + eight sample products (development only) |

## Applying the migrations

Simplest way — the Supabase dashboard:

1. Create a project at https://supabase.com.
2. Open **SQL Editor → New query**.
3. Paste the contents of `migrations/0001_init.sql` and press **Run**.
4. (Optional, for sample data) paste `seed.sql` and run it too.

## Schema

### categories

| column | type | notes |
|--------|------|-------|
| `id` | uuid | primary key |
| `name` | text | required |
| `subtitle` | text | headline shown on the public page |
| `description` | text | supporting paragraph |
| `display_order` | int | controls section order on the homepage |
| `created_at` | timestamptz | |

### products

| column | type | notes |
|--------|------|-------|
| `id` | uuid | primary key |
| `category_id` | uuid | → `categories.id`, `on delete cascade` |
| `name` | text | required |
| `description` | text | |
| `price` | numeric | checked `>= 0` |
| `image_url` | text | Cloudinary URL (or local placeholder in dev) |
| `available` | boolean | |
| `created_at` | timestamptz | |

### admins

| column | type | notes |
|--------|------|-------|
| `id` | uuid | primary key |
| `email` | text | unique; one row per allowed admin |

## Row Level Security

RLS is enabled on all three tables. The policies:

- **categories / products — select:** anyone can read (`using (true)`).
- **categories / products — insert/update/delete:** only admins, via the `public.is_admin()` helper.
- **admins — select:** only admins can read the admin list (the frontend uses this to check your role).

`is_admin()` is a `security definer` function that looks up `auth.jwt() ->> 'email'` in the `admins` table. Because it's `security definer`, regular users can't tamper with the check.

You can review every policy in Supabase under **Table Editor → (table) → RLS policies**.

## Creating the first admin

1. Create the user: **Authentication → Users → Add user** (email + password).
2. Grant admin access by inserting their email into the `admins` table — in the SQL Editor:

```sql
insert into public.admins (email) values ('you@example.com');
```

The email must match the authenticated user's email exactly.

## Seed data

`seed.sql` inserts:

- **Handmade Flowers** — Pink Tulip, Lavender Bloom, Little Daisy, Pastel Bloom
- **Key Rings** — Strawberry Charm, Teddy Key Ring
- **Clippers** — Garden Bow, Rose Clip

Image URLs in the seed point to local placeholder SVGs (`/images/products/...`) for development. In production, products added via `/admin` store Cloudinary URLs instead — so the seed images are a dev-time nicety only.

To reset your data later (dev only), run `truncate table public.products, public.categories;` before re-running the seed.