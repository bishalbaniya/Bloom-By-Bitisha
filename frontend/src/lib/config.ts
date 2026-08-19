const env = import.meta.env;

export const siteConfig = {
  name: 'Bloom by Bitisha',
  tagline: 'Little things, made with love.',
  whatsappNumber: env.VITE_WHATSAPP_NUMBER || '',
  socialLinks: {
    instagram: env.VITE_INSTAGRAM_URL || 'https://instagram.com/',
    facebook: env.VITE_FACEBOOK_URL || 'https://facebook.com/',
    tiktok: env.VITE_TIKTOK_URL || 'https://tiktok.com/',
  },
};

export function getWhatsappLink(message?: string): string {
  if (!siteConfig.whatsappNumber) return '';
  const text = message
    ? `?text=${encodeURIComponent(message)}`
    : '';
  return `https://wa.me/${siteConfig.whatsappNumber}${text}`;
}

export function formatPrice(price: number): string {
  const n = Number(price);
  if (!Number.isFinite(n)) return 'Rs. 0';
  return `Rs. ${n.toLocaleString('en-IN')}`;
}

/** Used when an admin adds an item without uploading an image. */
export const fallbackProductImage = '/images/products/pink-tulip.svg';

export function productWhatsappMessage(name: string, price: number): string {
  return `Hi! I'm interested in the ${name} (${formatPrice(price)}). Is it available?`;
}