import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

export async function isAdmin(user: User | null): Promise<boolean> {
  if (!user?.email) return false;
  const { data, error } = await supabase!
    .from('admins')
    .select('id')
    .eq('email', user.email)
    .maybeSingle();
  return !error && Boolean(data);
}