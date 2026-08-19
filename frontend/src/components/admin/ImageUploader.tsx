import { useRef, useState } from 'react';
import { UploadCloud, RefreshCw } from 'lucide-react';
import { validateImageFile } from '../../lib/cloudinary';
import { useAutoClearError } from '../../hooks/useAutoClearError';

export default function ImageUploader({
  label,
  preview,
  fileName,
  onSelect,
  busy = false,
}: {
  label: string;
  preview: string | null;
  fileName?: string | null;
  onSelect: (file: File) => void;
  busy?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  useAutoClearError(error, setError);
  const [dragging, setDragging] = useState(false);

  const pick = (file: File | undefined | null) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    onSelect(file);
  };

  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted">{label}</span>

      {preview ? (
        <div className="rounded-xl border border-plum/10 bg-white p-2.5 dark:border-rose/20 dark:bg-nightCard">
          <div className="flex items-center gap-3">
            <img src={preview} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
            <p className="min-w-0 flex-1 truncate text-sm text-plum dark:text-nightText">
              {fileName || 'Image ready'}
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="hidden shrink-0 items-center gap-2 rounded-lg border border-roseDeep/40 bg-blush px-3 py-2 text-sm font-semibold text-roseDeep transition-colors hover:border-roseDeep hover:bg-roseLight/50 disabled:cursor-wait disabled:opacity-60 dark:border-rose/40 dark:bg-nightSurface dark:text-roseLight dark:hover:bg-nightSurface/70 sm:inline-flex"
            >
              <RefreshCw size={15} /> Replace image
            </button>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-roseDeep/40 bg-blush px-3 py-2 text-sm font-semibold text-roseDeep transition-colors hover:border-roseDeep hover:bg-roseLight/50 disabled:cursor-wait disabled:opacity-60 dark:border-rose/40 dark:bg-nightSurface dark:text-roseLight dark:hover:bg-nightSurface/70 sm:hidden"
          >
            <RefreshCw size={15} /> Replace image
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-sm transition-colors disabled:cursor-wait disabled:opacity-60 ${
            dragging
              ? 'border-roseDeep bg-blush/60 dark:bg-nightSurface'
              : 'border-plum/20 text-plum/60 hover:border-roseDeep hover:bg-blush/40 dark:border-rose/30 dark:text-nightMuted dark:hover:bg-nightSurface'
          }`}
        >
          <UploadCloud size={22} className="text-roseDeep dark:text-roseLight" aria-hidden />
          <span className="font-medium">{busy ? 'Uploading image…' : 'Upload image'}</span>
          <span className="text-xs">Drag & drop or choose a file (JPG, PNG, WebP, AVIF · max 8MB)</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {error && <p className="mt-1 text-xs text-roseDeep dark:text-roseLight">{error}</p>}
    </div>
  );
}