import type { CategoryWithProducts, Product } from '../../types';
import Reveal from '../common/Reveal';
import ProductGrid from '../products/ProductGrid';
import { FlowerLineArt } from '../common/Decorations';

const accents = [
  { ornament: 'text-sage' },
  { ornament: 'text-peach' },
  { ornament: 'text-orange' },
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

  return (
    <section className="relative overflow-hidden bg-cream dark:bg-night" id={index === 0 ? 'collection' : undefined}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-blush/60 to-transparent dark:from-nightSurface/80" />

      <div className="relative mx-auto max-w-6xl px-6 py-20 sm:px-8 md:py-28">
        <Reveal>
          {index === 0 ? (
            <div>
              <p className="eyebrow">The collection</p>
              <h2 className="mt-4 font-serif text-5xl font-medium leading-[1.02] text-plum dark:text-nightText sm:text-6xl md:text-[4rem]">
                {category.name.split(' ').map((word, i) => (
                  <span key={i} className="block">
                    {word}
                  </span>
                ))}
              </h2>
            </div>
          ) : (
            <div className={`grid items-end gap-6 md:grid-cols-[1.15fr_1fr] ${alternate ? 'md:grid-cols-[1fr_1.15fr]' : ''}`}>
              <div className={alternate ? 'md:order-2 md:text-right' : ''}>
                <p className="eyebrow">The collection</p>
                <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum dark:text-nightText sm:text-5xl">
                  {category.name}
                </h2>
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