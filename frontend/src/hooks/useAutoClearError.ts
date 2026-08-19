import { useEffect } from 'react';

export function useAutoClearError(error: string, setError: (v: string) => void, ms = 4000) {
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(''), ms);
    return () => clearTimeout(t);
  }, [error, setError, ms]);
}