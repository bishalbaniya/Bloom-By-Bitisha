# Bloom by Bitisha

A warm, handmade boutique website for **Bloom by Bitisha** — handmade flowers, key rings, clippers and little treasures. One long editorial page for visitors, plus a small admin dashboard for the owner.

**Stack:** React + Vite + TypeScript + Tailwind CSS · Supabase (database, auth, RLS) · Cloudinary (product images) · Framer Motion · Lucide icons.

```
frontend/       React app (public site + /admin)
supabase/       SQL migrations, seed data, setup guide
assets/         your real logo & product photos (see "Replacing images")
```

## Requirements

- Node.js 18+
- npm
- A free [Supabase](https://supabase.com) account
- A free [Cloudinary](https://cloudinary.com) account
- A WhatsApp number (any phone can be used)

## Quick start

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. With no `.env` values set, the site shows a built-in **preview collection** so it always looks complete. The admin area at http://localhost:5173/admin will show a message until Supabase is configured.

Production build:

```bash
npm run build
npm run preview
```

## 1. Create a Supabase project

1. Go to https://supabase.com → **New project**.
2. Pick a name (e.g. `bloom-by-bitisha`) and a strong database password. Note the password down.
3. Wait for the project to spin up, then open **Project Settings → API**.
4. You'll find two values you need later:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

## 2. Run the database migration

Open **SQL Editor → New query** in the Supabase dashboard, paste the entire contents of `supabase/migrations/0001_init.sql`, and press **Run**. Then run `0002_images_site_content.sql` and `0003_simplify_catalog.sql` the same way.

Together these create:

- `categories` (name only — a simple grouping)
- `products` (category_id → categories.id, name, description, price, image_url, cloudinary_public_id, available)
- `admins` (email list of people allowed into `/admin`)
- `site_content` (admin-managed website images: hero main/secondary, brand story)
- Row Level Security (read for everyone, write for admins only)
- A database trigger that **blocks deleting a category that still contains products**

## 3. Load seed data (optional, for development)

Paste `supabase/seed.sql` into the SQL Editor and run it. This adds three categories and eight sample products that use the placeholder images in `frontend/public/images/products/`.

> The seed images are local paths (`/images/products/...`) for development only. Real products added through the admin dashboard store Cloudinary URLs instead.

## 4. Create your first admin account

1. In Supabase: **Authentication → Users → Add user**, enter your email + password. (You can also sign up in the admin login form — see below.)
2. In the **SQL Editor**, run:

```sql
insert into public.admins (email) values ('you@example.com');
```

Replace `you@example.com` with your email exactly as it appears on the Supabase user.

If you'd rather sign up from the site: make sure **Authentication → Providers → Email** is enabled, go to `/admin`, click a "Sign up" link if shown, then add your email to the `admins` table.

## 5. Set up Cloudinary for image uploads

Images are uploaded from the browser straight to Cloudinary, then Cloudinary's URL (and its `public_id`) are saved in Supabase. We use an **unsigned upload preset** so no API secret ever appears in the frontend.

1. Create a free account at https://cloudinary.com.
2. Dashboard shows your **Cloud Name** → `VITE_CLOUDINARY_CLOUD_NAME`.
3. Go to **Settings → Upload → Add upload preset**:
   - **Signing mode:** *Unsigned*  ← must be Unsigned, or uploads fail
   - **Folder:** leave empty in Cloudinary — folders are chosen by the app (`bloom-by-bitisha/products`, `/site`)
   - **Delivery type:** *Upload*
   - Save, then copy the **Upload preset name** → `VITE_CLOUDINARY_UPLOAD_PRESET`.

**Never** put your API Secret anywhere in the frontend. Unsigned presets are designed for public browser uploads.

Deleting images runs through a small serverless function (`frontend/api/cloudinary/delete.ts`), which is the only place the Cloudinary **API secret** is used. See "Deploy to Vercel" below.

## 6. Configure environment variables

Edit `frontend/.env` (copy from `.env.example`):

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...

VITE_CLOUDINARY_CLOUD_NAME=...
VITE_CLOUDINARY_UPLOAD_PRESET=...

VITE_WHATSAPP_NUMBER=9779800000000
# country code, digits only — no +, spaces or dashes

VITE_INSTAGRAM_URL=https://instagram.com/your-handle
VITE_FACEBOOK_URL=https://facebook.com/your-page
VITE_TIKTOK_URL=https://tiktok.com/@your-handle
```

All values live in one place. If `VITE_WHATSAPP_NUMBER` is empty, the "Order via WhatsApp" buttons are replaced with a friendly note instead of breaking.

Server-only variables (deployed on Vercel, never in the frontend):

```bash
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

These are read by the `api/cloudinary/delete` serverless function only. Never prefix them with `VITE_`.

## 7. Using the admin

Go to `/admin` and sign in. The dashboard has three sections:

1. **Categories** — Add and edit a category by name only. Each row shows how many products it contains. A category **can only be deleted when it has no products** (delete or move those products first) — enforced in the app *and* by a database trigger.
2. **Products** — Add a product (image, name, category, price, description, availability). Edit a product to change details or replace its image; the old Cloudinary image is removed automatically. Product images are **required** when adding.
3. **Website images** — Upload/replace the hero main image, hero secondary images, and the brand story image. These appear on the public site without any code changes.

Every image uploads to Cloudinary and its URL + `public_id` are saved in Supabase.

**Deleting** a product permanently removes:
- the Cloudinary image (via the serverless endpoint), then
- the database record.

A confirmation dialog always asks first. If Cloudinary deletion fails, nothing is deleted and an error is shown.

Changes appear on the public site immediately — no redeploy needed.

## 8. Replacing placeholder images

- Your real **logo**: drop it at `assets/logos/` and swap the text logo in `frontend/src/components/layout/Navbar.tsx`.
- Your real **product photos**: drop them at `assets/product-images/`, then either
  - upload through the admin (recommended — stores a Cloudinary URL), or
  - replace the SVG files in `frontend/public/images/products/` with same-named `.jpg`/`.png` files and update `frontend/src/data/fallbackProducts.ts` + `supabase/seed.sql` image paths.

The placeholder images are hand-drawn SVG "product shots" that match the brand, so the site looks finished before you have real photos.

## 9. Deploy to Vercel

1. Push this repository to GitHub.
2. Import it in Vercel.
3. **Root directory:** `frontend`
4. **Build command:** `npm run build` · **Output:** `dist`
5. Add every `VITE_*` variable from `.env.example` to the Vercel **Environment Variables** for Production.
6. Add the server-only variables too (used by the serverless function):

```bash
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

7. Deploy. `/` is the public site, `/admin` is the dashboard.

The `frontend/api/` folder is auto-detected by Vercel as serverless functions. It only handles Cloudinary deletion — no separate server or VPS is involved.

## Project map

```
frontend/
  api/cloudinary/delete.ts   Vercel serverless: Cloudinary deletion (server-only secret)
  src/
    components/
      layout/      Navbar (theme toggle), Footer
      hero/        Hero, BrandStory, QuoteSection
      products/    ProductCard, ProductGrid, ProductModal
      categories/  CategorySection
      contact/     ContactSection (closing/social)
      common/      SocialLinks, BrandIcons, Reveal
      admin/       CategoryForm, ProductForm, SiteImagesAdmin, ConfirmDialog, ImageUploader
    pages/         Home.tsx (public), Admin.tsx (/admin dashboard)
    hooks/         useCatalog.ts, useSiteImages.ts, useImagePreview.ts
    services/      categories.ts, products.ts, siteContent.ts, admin.ts
    lib/           supabase.ts, cloudinary.ts, config.ts, theme.ts
    data/          fallbackProducts.ts (development-only preview)
    types/         index.ts
supabase/
  migrations/0001_init.sql              schema + RLS + is_admin()
  migrations/0002_images_site_content.sql  product/category images + site_content
  seed.sql                              sample categories & products
  README.md                             database setup guide
```