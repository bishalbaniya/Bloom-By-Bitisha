import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { Product } from '../../types';
import { formatPrice, getWhatsappLink, productWhatsappMessage } from '../../lib/config';
import { WhatsAppIcon } from '../common/BrandIcons';

export default function ProductModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  if (!product) return null;

  const waLink = getWhatsappLink(productWhatsappMessage(product.name, product.price));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-plum/50 backdrop-blur-sm animate-fade-in" />

      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] bg-cream shadow-soft sm:rounded-[2rem] animate-slide-up dark:bg-night"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-plum/70 shadow-sm ring-1 ring-plum/10 transition-colors hover:text-roseDeep dark:bg-nightSurface dark:text-nightText"
        >
          <X size={18} />
        </button>

        <div className="grid sm:grid-cols-2">
          <div className="max-h-72 overflow-hidden bg-white sm:max-h-none dark:bg-nightSurface">
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          </div>

          <div className="flex flex-col gap-4 bg-gradient-to-br from-cream to-roseLight/30 p-6 sm:p-8 dark:from-nightSurface dark:to-nightCard">
            <h3 className="font-serif text-3xl text-plum dark:text-nightText">{product.name}</h3>
            <p className="eyebrow">{product.category_name || 'Handmade'}</p>
            <p className="text-xl font-semibold text-roseDeep dark:text-roseLight">{formatPrice(product.price)}</p>
            {product.description && (
              <p className="leading-relaxed text-plum/80 dark:text-nightMuted">{product.description}</p>
            )}
            <p className="flex items-center gap-2 text-sm text-muted dark:text-nightMuted">
              <span
                className={`h-2 w-2 rounded-full ${product.available ? 'bg-sage' : 'bg-rose'}`}
                aria-hidden
              />
              {product.available ? 'Available' : 'Currently unavailable'}
            </p>

            <div className="mt-auto flex flex-col gap-3 pt-4">
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  aria-disabled={!product.available}
                >
                  <WhatsAppIcon size={16} />
                  Order via WhatsApp
                </a>
              ) : (
                <p className="rounded-2xl bg-blush px-4 py-3 text-sm text-plum/80 dark:bg-nightSurface dark:text-nightMuted">
                  Ordering isn’t set up yet — please reach out on Instagram or Facebook.
                </p>
              )}
              <button type="button" onClick={onClose} className="btn-outline">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}