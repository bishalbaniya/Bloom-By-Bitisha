import { supabase } from '../lib/supabase';
import { deleteCloudinaryAsset } from '../lib/cloudinary';
import { fetchProducts } from './products';
import type { Category } from '../types';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase!
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return data as Category[];
}

export async function createCategory(input: {
  name: string;
  subtitle?: string;
  description?: string;
  display_order: number;
  image_url: string | null;
  cloudinary_public_id: string | null;
}): Promise<Category> {
  const { data, error } = await supabase!
    .from('categories')
    .insert({
      name: input.name,
      subtitle: input.subtitle || null,
      description: input.description || null,
      display_order: input.display_order,
      image_url: input.image_url,
      cloudinary_public_id: input.cloudinary_public_id,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Category;
}

/**
 * Permanently deletes a category and everything inside it:
 * product Cloudinary images + rows, then the category's own image + row.
 * Aborts (deleting nothing) if any Cloudinary deletion fails.
 */
export async function deleteCategoryPermanently(id: string): Promise<void> {
  const products = await fetchProducts();
  const members = products.filter((p) => p.category_id === id);

  for (const product of members) {
    await deleteCloudinaryAsset(product.cloudinary_public_id);
  }

  const category = await fetchCategory(id);

  if (members.length > 0) {
    const { error } = await supabase!
      .from('products')
      .delete()
      .in('id', members.map((p) => p.id));
    if (error) throw error;
  }

  if (category?.cloudinary_public_id) {
    await deleteCloudinaryAsset(category.cloudinary_public_id);
  }

  const { error } = await supabase!.from('categories').delete().eq('id', id);
  if (error) throw error;
}

async function fetchCategory(id: string): Promise<Category | null> {
  const { data, error } = await supabase!.from('categories').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Category | null;
}