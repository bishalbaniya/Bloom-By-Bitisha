import type { Category, Product } from '../types';

// ponytail: DEVELOPMENT-ONLY static fallback shown when Supabase isn't configured.
// The live website is fully driven by Supabase + Cloudinary. Never treat this as content.
const image = (name: string) => `/images/products/${name}.svg`;

export const fallbackCategories: Category[] = [
  { id: 'c1', name: 'Handmade Flowers', subtitle: 'Flowers that never fade.', description: 'A little bloom for a little moment — made by hand and meant to stay.', display_order: 1, image_url: image('pink-tulip'), cloudinary_public_id: null, created_at: '' },
  { id: 'c2', name: 'Key Rings', subtitle: 'A little charm for every day.', description: 'Small enough to carry anywhere. Special enough to make you smile.', display_order: 2, image_url: image('strawberry-charm'), cloudinary_public_id: null, created_at: '' },
  { id: 'c3', name: 'Clippers', subtitle: 'The little details matter.', description: 'Thoughtfully made pieces for the moments when the smallest details make all the difference.', display_order: 3, image_url: image('garden-bow'), cloudinary_public_id: null, created_at: '' },
];

export const fallbackProducts: Product[] = [
  { id: 'p1', category_id: 'c1', name: 'Pink Tulip', description: 'A delicate handmade tulip crafted with care.', price: 350, image_url: image('pink-tulip'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p2', category_id: 'c1', name: 'Lavender Bloom', description: 'A soft, calming bloom made to sit quietly by your window.', price: 380, image_url: image('lavender-bloom'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p3', category_id: 'c1', name: 'Little Daisy', description: 'A cheerful little daisy for brightening a corner.', price: 300, image_url: image('little-daisy'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p4', category_id: 'c1', name: 'Pastel Bloom', description: 'A gentle pastel flower with a dreamy look.', price: 420, image_url: image('pastel-bloom'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p5', category_id: 'c2', name: 'Strawberry Charm', description: 'A tiny strawberry that goes wherever you go.', price: 250, image_url: image('strawberry-charm'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p6', category_id: 'c2', name: 'Teddy Key Ring', description: 'A little teddy to keep your keys company.', price: 280, image_url: image('teddy-keyring'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p7', category_id: 'c3', name: 'Garden Bow', description: 'A sweet bow clip for everyday prettiness.', price: 220, image_url: image('garden-bow'), cloudinary_public_id: null, available: true, created_at: '' },
  { id: 'p8', category_id: 'c3', name: 'Rose Clip', description: 'A small rose made for little details.', price: 240, image_url: image('rose-clip'), cloudinary_public_id: null, available: true, created_at: '' },
];