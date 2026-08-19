-- Seed data for development.
-- Replace the image paths below with real Cloudinary URLs once you have product photos.

insert into public.categories (id, name, subtitle, description, display_order) values
  ('11111111-1111-1111-1111-111111111111', 'Handmade Flowers', 'Flowers that never fade.', 'A little bloom for a little moment — made by hand and meant to stay.', 1),
  ('22222222-2222-2222-2222-222222222222', 'Key Rings', 'A little charm for every day.', 'Small enough to carry anywhere. Special enough to make you smile.', 2),
  ('33333333-3333-3333-3333-333333333333', 'Clippers', 'The little details matter.', 'Thoughtfully made pieces for the moments when the smallest details make all the difference.', 3)
on conflict (id) do nothing;

-- placeholder images live in frontend/public/images/products/ during development.
insert into public.products (id, category_id, name, description, price, image_url, available) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111', 'Pink Tulip', 'A delicate handmade tulip crafted with care.', 350, '/images/products/pink-tulip.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111', 'Lavender Bloom', 'A soft, calming bloom made to sit quietly by your window.', 380, '/images/products/lavender-bloom.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '11111111-1111-1111-1111-111111111111', 'Little Daisy', 'A cheerful little daisy for brightening a corner.', 300, '/images/products/little-daisy.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '11111111-1111-1111-1111-111111111111', 'Pastel Bloom', 'A gentle pastel flower with a dreamy look.', 420, '/images/products/pastel-bloom.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '22222222-2222-2222-2222-222222222222', 'Strawberry Charm', 'A tiny strawberry that goes wherever you go.', 250, '/images/products/strawberry-charm.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '22222222-2222-2222-2222-222222222222', 'Teddy Key Ring', 'A little teddy to keep your keys company.', 280, '/images/products/teddy-keyring.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '33333333-3333-3333-3333-333333333333', 'Garden Bow', 'A sweet bow clip for everyday prettiness.', 220, '/images/products/garden-bow.svg', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8', '33333333-3333-3333-3333-333333333333', 'Rose Clip', 'A small rose made for little details.', 240, '/images/products/rose-clip.svg', true)
on conflict (id) do nothing;