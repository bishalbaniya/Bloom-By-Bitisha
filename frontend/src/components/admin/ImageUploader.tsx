import { useEffect, useRef, useState } from 'react';
import { UploadCloud, RefreshCw, Maximize2, X } from 'lucide-react';
import { validateImageFile } from '../../lib/cloudinary';
import ErrorBanner from '../common/ErrorBanner';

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
  const [dragging, setDragging] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [scale, setScale] = useState(1);
  const [pinching, setPinching] = useState(false);
  const pinchRef = useRef<{ d: number; scale: number } | null>(null);
  const originRef = useRef({ x: 50, y: 50 });
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!viewing) return;
    const close = () => setViewing(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const onPop = () => close();
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onPop);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.history.pushState(null, '');
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPop);
      document.body.style.overflow = prev;
    };
  }, [viewing]);

  const pinchDist = (t: React.TouchList) => {
    const [a, b] = [t[0], t[1]];
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const rect = imgRef.current?.getBoundingClientRect();
      const [a, b] = [e.touches[0], e.touches[1]];
      const mx = (a.clientX + b.clientX) / 2;
      const my = (a.clientY + b.clientY) / 2;
      originRef.current = {
        x: rect ? ((mx - rect.left) / rect.width) * 100 : 50,
        y: rect ? ((my - rect.top) / rect.height) * 100 : 50,
      };
      pinchRef.current = { d: pinchDist(e.touches), scale };
      setPinching(true);
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const next = Math.min(5, Math.max(1, pinchRef.current.scale * (pinchDist(e.touches) / pinchRef.current.d)));
      setScale(next);
    }
  };

  const onTouchEnd = () => {
    pinchRef.current = null;
    setPinching(false);
  };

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
              onClick={() => {
                setViewing(true);
                setScale(1);
                originRef.current = { x: 50, y: 50 };
              }}
              aria-label="View image fullscreen"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-plum/20 text-plum/70 transition-colors hover:border-roseDeep hover:text-roseDeep dark:border-rose/30 dark:text-nightMuted dark:hover:text-roseLight"
            >
              <Maximize2 size={15} />
            </button>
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
      {error && <ErrorBanner className="mt-1 text-xs" message={error} onDismiss={() => setError('')} />}

      {viewing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-plum/80 p-4 backdrop-blur-sm"
          onClick={() => setViewing(false)}
        >
          <button
            type="button"
            onClick={() => setViewing(false)}
            aria-label="Close fullscreen"
            className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-plum/80 shadow-sm transition-colors hover:text-roseDeep dark:bg-nightSurface dark:text-nightText"
          >
            <X size={18} />
          </button>
          <img
            ref={imgRef}
            src={preview!}
            alt=""
            style={{
              transform: `scale(${scale})`,
              transformOrigin: `${originRef.current.x}% ${originRef.current.y}%`,
              touchAction: 'none',
            }}
            className={`max-h-[85vh] max-w-full select-none rounded-xl object-contain shadow-2xl ${
              pinching ? '' : 'transition-transform duration-150'
            }`}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          />
        </div>
      )}
    </div>
  );
}