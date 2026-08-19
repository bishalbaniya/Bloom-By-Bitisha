import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { fetchSiteContent } from '../services/siteContent';
import { siteContentKeys } from '../types';

export interface SiteImages {
  heroMain: string | null;
  heroSecondary1: string | null;
  heroSecondary2: string | null;
  brandStory: string | null;
}

// Development-only stand-ins shown when Supabase isn't configured (or unreachable).
// Real content images come from Cloudinary via Supabase.
const DEV_FALLBACKS: SiteImages = {
  heroMain: '/images/products/pink-tulip.svg',
  heroSecondary1: '/images/products/strawberry-charm.svg',
  heroSecondary2: '/images/products/garden-bow.svg',
  brandStory: '/images/products/lavender-bloom.svg',
};

export function useSiteImages(): { images: SiteImages; loading: boolean } {
  const [images, setImages] = useState<SiteImages>({
    heroMain: null,
    heroSecondary1: null,
    heroSecondary2: null,
    brandStory: null,
  });
  const [loading, setLoading] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setImages(DEV_FALLBACKS);
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const rows = await fetchSiteContent();
        if (!active) return;
        setImages({
          heroMain: rows[siteContentKeys.heroMain]?.image_url ?? null,
          heroSecondary1: rows[siteContentKeys.heroSecondary1]?.image_url ?? null,
          heroSecondary2: rows[siteContentKeys.heroSecondary2]?.image_url ?? null,
          brandStory: rows[siteContentKeys.brandStory]?.image_url ?? null,
        });
      } catch {
        if (active) setImages(DEV_FALLBACKS);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return { images, loading };
}