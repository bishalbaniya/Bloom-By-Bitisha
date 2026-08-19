import { useEffect, useState } from 'react';

/**
 * Object URL preview for a selected file; falls back to an existing image URL.
 * Cleans up the object URL when the file changes.
 */
export function useImagePreview(file: File | null, existingUrl?: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(existingUrl ?? null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, existingUrl]);

  return url;
}