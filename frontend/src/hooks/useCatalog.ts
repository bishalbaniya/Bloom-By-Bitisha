import { useEffect, useState } from 'react';
import type { Category, CategoryWithProducts, Product } from '../types';
import { fallbackCategories, fallbackProducts } from '../data/fallbackProducts';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchCategories } from '../services/categories';
import { fetchProducts } from '../services/products';

interface CatalogState {
  categories: CategoryWithProducts[];
  loading: boolean;
  error: string | null;
  usingFallback: boolean;
}

function groupByCategory(categories: Category[], products: Product[]): CategoryWithProducts[] {
  return categories
    .map((cat) => ({ ...cat, products: products.filter((p) => p.category_id === cat.id) }))
    .sort((a, b) => a.display_order - b.display_order);
}

export function useCatalog(): CatalogState {
  const [state, setState] = useState<CatalogState>({
    categories: [],
    loading: true,
    error: null,
    usingFallback: false,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState({
        categories: groupByCategory(fallbackCategories, fallbackProducts),
        loading: false,
        error: null,
        usingFallback: true,
      });
      return;
    }

    let active = true;
    (async () => {
      try {
        const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
        if (active) {
          setState({ categories: groupByCategory(cats, prods), loading: false, error: null, usingFallback: false });
        }
      } catch {
        if (active) {
          setState({
            categories: groupByCategory(fallbackCategories, fallbackProducts),
            loading: false,
            error: 'We could not load the collection right now. Please try again in a moment.',
            usingFallback: true,
          });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return state;
}