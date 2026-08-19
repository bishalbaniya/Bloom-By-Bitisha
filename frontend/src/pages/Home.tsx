import { useCallback, useState } from 'react';
import { useCatalog } from '../hooks/useCatalog';
import { useSiteImages } from '../hooks/useSiteImages';
import type { Product } from '../types';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/hero/Hero';
import BrandStory from '../components/hero/BrandStory';
import QuoteSection from '../components/hero/QuoteSection';
import CategorySection from '../components/categories/CategorySection';
import ContactSection from '../components/contact/ContactSection';
import ProductModal from '../components/products/ProductModal';
import { AlertCircle } from 'lucide-react';

export default function Home() {
  const { categories, loading, error, usingFallback } = useCatalog();
  const { images } = useSiteImages();
  const [selected, setSelected] = useState<Product | null>(null);

  const handleSelect = useCallback((p: Product) => {
    const cat = categories.find((c) => c.id === p.category_id);
    setSelected({ ...p, category_name: cat?.name });
  }, [categories]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero images={images} />

        {error && (
          <div className="mx-auto max-w-xl px-6 pb-4">
            <p className="flex items-center justify-center gap-2 rounded-2xl bg-rose/20 px-4 py-3 text-center text-sm text-plum/80 dark:text-nightText">
              <AlertCircle size={16} aria-hidden />
              {error}
            </p>
          </div>
        )}

        {usingFallback && !loading && (
          <div className="mx-auto max-w-xl px-6 pb-4">
            <p className="rounded-2xl bg-blush/70 px-4 py-2.5 text-center text-xs text-plum/80 dark:bg-nightSurface dark:text-nightMuted">
              Preview collection shown — connect Supabase for the live catalog.
            </p>
          </div>
        )}

        <BrandStory images={images} />

        <QuoteSection text="Made slowly. Made with love." tone="rose" />

        <div className="flex flex-col">
          {loading ? (
            <SkeletonGrid />
          ) : categories.length === 0 ? (
            <p className="pb-24 text-center font-serif text-2xl italic text-plum/80 dark:text-nightMuted">
              The collection is being put together — check back soon.
            </p>
          ) : (
            categories.map((category, i) => (
              <CategorySection
                key={category.id}
                category={category}
                onSelect={handleSelect}
                alternate={i % 2 === 1}
                index={i}
              />
            ))
          )}
        </div>

        <QuoteSection text="The smallest details can hold the biggest feelings." tone="soft" source="Bloom by Bitisha" />
        <ContactSection />
      </main>
      <Footer />

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-8">
      <div className="mx-auto mb-10 h-12 w-64 animate-pulse rounded-full bg-blush dark:bg-nightSurface" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-[1.75rem] bg-white/70 ring-1 ring-rose/15 dark:bg-nightCard">
            <div className="aspect-[4/3] animate-pulse bg-blush dark:bg-nightSurface" />
            <div className="space-y-2 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded-full bg-blush dark:bg-nightSurface" />
              <div className="h-3 w-1/2 animate-pulse rounded-full bg-blush/70 dark:bg-nightSurface" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}