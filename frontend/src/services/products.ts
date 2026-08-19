import { supabase } from '../lib/supabase';
import { deleteCloudinaryAsset } from '../lib/cloudinary';
import type { Product } from '../types';

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase!
    .from('products')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data as Product[];
}

export interface ProductInput {
  category_id: string;
  name: string;
  price: number;
  image_url: string;
  cloudinary_public_id: string | null;
  description?: string;
  available: boolean;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data, error } = await supabase!
    .from('products')
    .insert({
      category_id: input.category_id,
      name: input.name,
      price: input.price,
      image_url: input.image_url,
      cloudinary_public_id: input.cloudinary_public_id,
      description: input.description || null,
      available: input.available,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Product;
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<void> {
  const { error } = await supabase!.from('products').update(input).eq('id', id);
  if (error) throw error;
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase!.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Product | null;
}

/**
 * Deletes a product fast: the DB row goes first, then the Cloudinary asset
 * is removed in the background so the UI isn't waiting on the serverless call.
 */
export async function deleteProductPermanently(id: string): Promise<void> {
  const product = await fetchProduct(id);
  if (!product) return;

  const { error } = await supabase!.from('products').delete().eq('id', id);
  if (error) throw error;

  if (product.cloudinary_public_id) {
    deleteCloudinaryAsset(product.cloudinary_public_id).catch(() => {});
  }
}