import type { CategoryWithProducts, Product } from '../../types';
import Reveal from '../common/Reveal';
import ProductGrid from '../products/ProductGrid';
import { FlowerLineArt, Petal } from '../common/Decorations';

// All categories share the same blush/pink system; the accent is a tiny
// supporting detail (sage for flowers, peach for key rings, orange for clippers).
const accents = [
  { ornament: 'text-sage', panel: 'bg-blush dark:bg-nightSurface', petal: 'text-sage' },
  { ornament: 'text-peach', panel: 'bg-blush dark:bg-nightSurface', petal: 'text-peach' },
  { ornament: 'text-orange', panel: 'bg-blush dark:bg-nightSurface', petal: 'text-orange' },
] as const;

const cardTints = [
  'bg-white/80 dark:bg-nightCard',
  'bg-blush/30 dark:bg-nightSurface',
  'bg-white/80 dark:bg-nightCard',
  'bg-blush/25 dark:bg-nightSurface',
];

export default function CategorySection({
  category,
  onSelect,
  alternate = false,
  index = 0,
}: {
  category: CategoryWithProducts;
  onSelect: (p: Product) => void;
  alternate?: boolean;
  index?: number;
}) {
  const accent = accents[index % accents.length];
  const featuredImage = category.image_url || category.products[0]?.image_url;

  return (
    <section className="relative overflow-hidden bg-cream dark:bg-night" id={index === 0 ? 'collection' : undefined}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-blush/60 to-transparent dark:from-nightSurface/80" />

      <div className="relative mx-auto max-w-6xl px-6 py-20 sm:px-8 md:py-28">
        <Reveal>
          {index === 0 ? (
            <div className="grid items-center gap-12 md:grid-cols-2">
              <div>
                <p className="eyebrow">{category.name}</p>
                <h2 className="mt-4 font-serif text-5xl font-medium leading-[1.02] text-plum dark:text-nightText sm:text-6xl md:text-[4rem]">
                  {(category.subtitle || category.name).split(' ').map((word, i) => (
                    <span key={i} className="block">
                      {word}
                    </span>
                  ))}
                </h2>
                {category.description && (
                  <p className="mt-6 max-w-md text-lg leading-relaxed text-muted dark:text-nightMuted">
                    {category.description}
                  </p>
                )}
              </div>
              <div className="relative mx-auto w-full max-w-sm">
                <div className={`absolute -inset-5 -z-10 rotate-3 rounded-[2.5rem] ${accent.panel}`} />
                <Petal className={`absolute -right-6 -top-6 -rotate-12 ${accent.petal}`} size={30} />
                <button
                  type="button"
                  onClick={() => category.products[0] && onSelect(category.products[0])}
                  aria-label={category.products[0] ? `View ${category.products[0].name}` : undefined}
                  className="group block w-full"
                >
                  {featuredImage ? (
                    <img
                      src={featuredImage}
                      alt={category.products[0]?.name ?? category.name}
                      loading="lazy"
                      className="aspect-square w-full rounded-[2rem] object-cover shadow-lift ring-1 ring-white/60 transition-transform duration-700 ease-out group-hover:scale-[1.02] dark:ring-rose/20"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center rounded-[2rem] bg-blush/60 text-plum/70 dark:bg-nightSurface dark:text-nightMuted">
                      <p className="font-serif text-lg italic">Add a collection image from the dashboard.</p>
                    </div>
                  )}
                </button>
                {category.products[0] && (
                  <div className="absolute -bottom-5 left-6 rounded-full bg-white/90 px-5 py-2 shadow-soft dark:bg-nightCard">
                    <p className="font-serif text-lg italic text-plum dark:text-nightText">{category.products[0].name}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={`grid items-end gap-6 md:grid-cols-[1.15fr_1fr] ${alternate ? 'md:grid-cols-[1fr_1.15fr]' : ''}`}>
              <div className={alternate ? 'md:order-2 md:text-right' : ''}>
                <p className="eyebrow">{category.name}</p>
                <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum dark:text-nightText sm:text-5xl">
                  {category.subtitle || category.name}
                </h2>
                {category.description && (
                  <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted dark:text-nightMuted md:ml-0">
                    {category.description}
                  </p>
                )}
              </div>
              <div className={`hidden md:block ${alternate ? 'md:order-1' : ''}`}>
                <FlowerLineArt className={`ml-auto ${accent.ornament}`} size={56} />
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1} className="mt-14">
          <ProductGrid
            products={category.products}
            categoryName={category.name}
            tints={cardTints}
            onSelect={onSelect}
          />
        </Reveal>
      </div>
    </section>
  );
}