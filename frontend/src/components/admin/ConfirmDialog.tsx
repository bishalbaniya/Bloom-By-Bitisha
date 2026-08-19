import { useState } from 'react';
import { useAutoClearError } from '../../hooks/useAutoClearError';

export default function ConfirmDialog({
  title,
  message,
  items,
  confirmLabel = 'Delete permanently',
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  items?: string[];
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useAutoClearError(error, setError);

  const handleConfirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deletion failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-plum/50 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-cream p-6 shadow-soft dark:bg-nightCard"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-2xl text-plum dark:text-nightText">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-plum/80 dark:text-nightMuted">{message}</p>
        {items && items.length > 0 && (
          <ul className="mt-3 max-h-32 space-y-1 overflow-y-auto rounded-lg bg-blush/50 p-3 text-xs text-plum/80 dark:bg-nightSurface dark:text-nightMuted">
            {items.map((item) => (
              <li key={item} className="truncate">
                · {item}
              </li>
            ))}
          </ul>
        )}
        {error && <p className="mt-3 text-sm text-roseDeep dark:text-roseLight">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn-outline" disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="btn bg-rose text-plum hover:bg-roseDeep hover:text-cream"
            disabled={busy}
          >
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}