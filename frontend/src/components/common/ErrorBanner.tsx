import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function ErrorBanner({
  message,
  onDismiss,
  ms = 5000,
  tone = 'error',
  className = '',
}: {
  message: string;
  onDismiss: () => void;
  ms?: number;
  tone?: 'error' | 'success';
  className?: string;
}) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    const t = setTimeout(() => dismissRef.current(), ms);
    return () => clearTimeout(t);
  }, [message, ms]);

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl px-3 py-2 text-sm ${
        tone === 'error'
          ? 'bg-roseDeep/10 text-roseDeep dark:bg-rose/15 dark:text-roseLight'
          : 'bg-sage/25 text-plum/90 dark:text-nightText'
      } ${className}`}
    >
      <span className="min-w-0 flex-1">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="shrink-0 rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100"
      >
        <X size={14} aria-hidden />
      </button>
    </div>
  );
}