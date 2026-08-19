export interface Category {
  id: string;
  name: string;
  subtitle: string | null;
  description: string | null;
  display_order: number;
  image_url: string | null;
  cloudinary_public_id: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string;
  cloudinary_public_id: string | null;
  available: boolean;
  created_at: string;
  /** set when a product is selected, to show its category in the modal */
  category_name?: string;
}

export interface CategoryWithProducts extends Category {
  products: Product[];
}

export interface SiteContent {
  id: string;
  key: string;
  image_url: string | null;
  cloudinary_public_id: string | null;
  text_value: string | null;
  updated_at: string;
}

/** The keys the website reads from site_content. */
export const siteContentKeys = {
  heroMain: 'hero_main_image',
  heroSecondary1: 'hero_secondary_image_1',
  heroSecondary2: 'hero_secondary_image_2',
  brandStory: 'brand_story_image',
} as const;

export type SiteContentKey = (typeof siteContentKeys)[keyof typeof siteContentKeys];