import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { validateImageFile } from '../../lib/cloudinary';

export default function ImageUploader({
  label,
  preview,
  fileName,
  onSelect,
  onClear,
  busy = false,
}: {
  label: string;
  preview: string | null;
  fileName?: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
  busy?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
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
        <div className="flex items-center gap-3 rounded-xl border border-plum/10 bg-white p-2.5 dark:border-rose/20 dark:bg-nightCard">
          <img src={preview} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-plum dark:text-nightText">{fileName || 'Image ready'}</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="mt-1 text-xs font-medium text-roseDeep hover:underline dark:text-roseLight"
            >
              Replace
            </button>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Remove image"
              className="rounded-full p-1.5 text-plum/50 hover:bg-rose/15 hover:text-roseDeep dark:text-nightMuted"
            >
              ✕
            </button>
          )}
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