import type { Product } from '../../types';
import { formatPrice, getWhatsappLink, productWhatsappMessage } from '../../lib/config';
import { WhatsAppIcon } from '../common/BrandIcons';
import { Heart } from 'lucide-react';

export default function ProductCard({
  product,
  categoryName,
  tint,
  onSelect,
}: {
  product: Product;
  categoryName: string;
  tint: string;
  onSelect: (p: Product) => void;
}) {
  const waLink = getWhatsappLink(productWhatsappMessage(product.name, product.price));

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] ${tint} ring-1 ring-rose/15 transition-all duration-300 hover:-translate-y-1 hover:ring-2 hover:ring-roseDeep/70 hover:shadow-rose dark:ring-rose/20 dark:hover:ring-rose`}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`View ${product.name}`}
        className="flex flex-1 flex-col text-left"
      >
        <span
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-rose opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 dark:bg-nightCard dark:text-roseLight"
          aria-hidden
        >
          <Heart size={15} className="fill-rose" />
        </span>
        <div className="overflow-hidden bg-white/50 dark:bg-nightCard/60">
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </div>
        <div className="flex flex-1 flex-col gap-1 px-5 pb-5 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-roseDeep dark:text-roseLight">
            {categoryName}
          </p>
          <h3 className="font-serif text-xl leading-snug text-plum dark:text-nightText">{product.name}</h3>
          {product.description && (
            <p className="line-clamp-1 text-sm text-muted dark:text-nightMuted">{product.description}</p>
          )}
          <p className="mt-auto pt-2 pr-12 text-sm font-semibold text-roseDeep dark:text-roseLight">
            {formatPrice(product.price)}
          </p>
        </div>
      </button>

      {waLink && (
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          aria-label={`Order ${product.name} via WhatsApp`}
          className="absolute bottom-4 right-4 hidden h-10 w-10 items-center justify-center rounded-full bg-plum text-cream opacity-0 shadow-soft transition-all duration-300 hover:bg-rose hover:text-plum group-hover:opacity-100 dark:bg-nightCard dark:text-nightText dark:hover:bg-rose dark:hover:text-plum md:inline-flex"
        >
          <WhatsAppIcon size={17} />
        </a>
      )}
    </div>
  );
}