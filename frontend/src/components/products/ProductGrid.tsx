import type { Product } from '../../types';
import ProductCard from './ProductCard';

export default function ProductGrid({
  products,
  categoryName,
  tints = ['bg-white/70', 'bg-blush/30', 'bg-roseLight/20', 'bg-peach/25'],
  onSelect,
}: {
  products: Product[];
  categoryName: string;
  tints?: string[];
  onSelect: (p: Product) => void;
}) {
  if (products.length === 0) {
    return (
      <p className="py-8 text-center font-serif text-2xl italic text-plum/70 dark:text-nightMuted">
        New little things are coming soon.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          categoryName={categoryName}
          tint={tints[i % tints.length]}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}