import { useCallback, useEffect, useState } from 'react';
import { fetchSiteContent, upsertSiteImage } from '../../services/siteContent';
import { cloudinaryFolders, prepareImage, uploadToCloudinary } from '../../lib/cloudinary';
import { siteContentKeys, type SiteContent, type SiteContentKey } from '../../types';
import ImageUploader from './ImageUploader';

const SITE_KEYS: { key: SiteContentKey; label: string; hint: string }[] = [
  { key: siteContentKeys.heroMain, label: 'Hero main image', hint: 'The large hero image at the top of the website.' },
  { key: siteContentKeys.heroSecondary1, label: 'Hero secondary image 1', hint: 'The small floating image on the right.' },
  { key: siteContentKeys.heroSecondary2, label: 'Hero secondary image 2', hint: 'The small floating image on the left.' },
  { key: siteContentKeys.brandStory, label: 'Brand story image', hint: 'The image in the “Made by hand” section.' },
];

export default function SiteImagesAdmin({
  onChanged,
  onError,
}: {
  onChanged: (message: string) => void;
  onError: (message: string) => void;
}) {
  const [rows, setRows] = useState<Record<string, SiteContent>>({});

  const refresh = useCallback(async () => {
    const data = await fetchSiteContent();
    setRows(data);
  }, []);

  useEffect(() => {
    refresh().catch(() => onError('Could not load website images.'));
  }, [refresh, onError]);

  return (
    <div className="space-y-4">
      {SITE_KEYS.map(({ key, label, hint }) => (
        <SiteImageRow
          key={key}
          contentKey={key}
          label={label}
          hint={hint}
          existing={rows[key]}
          onSaved={() => {
            refresh();
            onChanged('Image updated');
          }}
          onError={onError}
        />
      ))}
    </div>
  );
}

function SiteImageRow({
  label,
  hint,
  contentKey,
  existing,
  onSaved,
  onError,
}: {
  label: string;
  hint: string;
  contentKey: SiteContentKey;
  existing?: SiteContent;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(existing?.image_url ?? null);

  useEffect(() => {
    if (!file) {
      setPreview(existing?.image_url ?? null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, existing]);

  const save = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadToCloudinary(await prepareImage(file), cloudinaryFolders.site);
      await upsertSiteImage(contentKey, uploaded, existing?.cloudinary_public_id);
      setFile(null);
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update this image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-plum/10 bg-white/70 p-4 dark:border-rose/15 dark:bg-nightCard/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-plum dark:text-nightText">{label}</p>
          <p className="mt-0.5 text-xs text-plum/60 dark:text-nightMuted">{hint}</p>
        </div>
        {existing?.image_url && !file && (
          <span className="shrink-0 rounded-full bg-sage/20 px-2.5 py-1 text-[11px] font-medium text-plum/80 dark:text-nightMuted">
            Set
          </span>
        )}
      </div>
      <div className="mt-3">
        <ImageUploader
          label=""
          preview={preview}
          fileName={file?.name ?? null}
          onSelect={setFile}
          busy={busy}
        />
        {file && (
          <button type="button" onClick={save} disabled={busy} className="btn-primary mt-3 w-full">
            {busy ? 'Uploading…' : 'Save image'}
          </button>
        )}
      </div>
    </div>
  );
}