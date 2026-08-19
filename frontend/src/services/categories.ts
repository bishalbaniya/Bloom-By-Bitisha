import { supabase } from '../lib/supabase';
import type { Category } from '../types';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase!
    .from('categories')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data as Category[];
}

export async function createCategory(name: string): Promise<Category> {
  const { data, error } = await supabase!
    .from('categories')
    .insert({ name })
    .select()
    .single();

  if (error) throw error;
  return data as Category;
}

export async function updateCategory(id: string, name: string): Promise<void> {
  const { error } = await supabase!.from('categories').update({ name }).eq('id', id);
  if (error) throw error;
}

/**
 * Deletes a category — only allowed when it has no products.
 * (The database also blocks this via a trigger, this is the friendly frontend guard.)
 */
export async function deleteCategory(id: string): Promise<void> {
  const { count, error: countError } = await supabase!
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id);
  if (countError) throw countError;

  if (count && count > 0) {
    throw new Error(`This category contains ${count} product(s). Delete or move them first.`);
  }

  const { error } = await supabase!.from('categories').delete().eq('id', id);
  if (error) throw error;
}