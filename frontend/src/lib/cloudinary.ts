const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const cloudinaryFolders = {
  products: 'bloom-by-bitisha/products',
  site: 'bloom-by-bitisha/site',
} as const;

export interface CloudinaryUpload {
  secure_url: string;
  public_id: string;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_BYTES = 8 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED.includes(file.type)) {
    return 'Please choose a JPG, PNG, WebP or AVIF image.';
  }
  if (file.size > MAX_BYTES) {
    return 'This image is too large. Please choose a smaller image (max 8MB).';
  }
  return null;
}

export async function uploadToCloudinary(file: File, folder: string): Promise<CloudinaryUpload> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.');
  }

  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('folder', folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: form }
  );

  if (!res.ok) {
    throw new Error('Could not upload the image. Please check your connection and try again.');
  }

  const data = await res.json();
  if (!data?.secure_url || !data?.public_id) {
    throw new Error('Could not upload the image. Please try again.');
  }
  return { secure_url: data.secure_url as string, public_id: data.public_id as string };
}

/**
 * Permanently deletes a Cloudinary asset.
 * Runs through the serverless endpoint so the API secret never reaches the browser.
 */
export async function deleteCloudinaryAsset(publicId: string | null | undefined): Promise<void> {
  if (!publicId) return;
  const res = await fetch('/api/cloudinary/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ public_id: publicId }),
  });
  // The serverless endpoint only exists on Vercel. In local dev a 404 just means
  // "nothing to delete here" — don't let it block the DB deletion.
  if (res.status === 404) return;
  if (!res.ok) {
    throw new Error('We couldn’t remove the image from Cloudinary. Please try again.');
  }
}