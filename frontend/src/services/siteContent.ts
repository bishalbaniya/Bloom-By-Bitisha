import { supabase } from '../lib/supabase';
import { deleteCloudinaryAsset } from '../lib/cloudinary';
import type { SiteContent, SiteContentKey } from '../types';

export async function fetchSiteContent(): Promise<Record<string, SiteContent>> {
  const { data, error } = await supabase!.from('site_content').select('*');
  if (error) throw error;
  const rows = data as SiteContent[];
  return Object.fromEntries(rows.map((row) => [row.key, row]));
}

/**
 * Saves an uploaded image for a site content key.
 * If the key already has a Cloudinary asset, the old one is deleted after saving.
 */
export async function upsertSiteImage(
  key: SiteContentKey,
  image: { secure_url: string; public_id: string }
): Promise<void> {
  const existing = await fetchSiteContent();
  const old = existing[key];

  try {
    const { error } = await supabase!.from('site_content').upsert(
      {
        key,
        image_url: image.secure_url,
        cloudinary_public_id: image.public_id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );
    if (error) throw error;
  } catch (err) {
    // DB save failed — don't leave the freshly uploaded image orphaned.
    await deleteCloudinaryAsset(image.public_id).catch(() => {});
    throw err;
  }

  if (old?.cloudinary_public_id) {
    await deleteCloudinaryAsset(old.cloudinary_public_id);
  }
}