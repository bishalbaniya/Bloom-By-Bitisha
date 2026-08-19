import { useState } from 'react';
import { createCategory } from '../../services/categories';
import { cloudinaryFolders, deleteCloudinaryAsset, uploadToCloudinary } from '../../lib/cloudinary';
import { useImagePreview } from '../../hooks/useImagePreview';
import ImageUploader from './ImageUploader';

export default function CategoryForm({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = useImagePreview(image, null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Collection name is required.');
      return;
    }
    if (!image) {
      setError('Choose a collection image.');
      return;
    }
    setBusy(true);
    try {
      const uploaded = await uploadToCloudinary(image, cloudinaryFolders.categories);
      try {
        await createCategory({
          name: name.trim(),
          subtitle: subtitle.trim(),
          description: description.trim(),
          display_order: Number(displayOrder) || 1,
          image_url: uploaded.secure_url,
          cloudinary_public_id: uploaded.public_id,
        });
      } catch (err) {
        await deleteCloudinaryAsset(uploaded.public_id).catch(() => {});
        throw err;
      }
      setName('');
      setSubtitle('');
      setDescription('');
      setDisplayOrder('1');
      setImage(null);
      onAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add collection.');
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full rounded-lg border border-plum/20 bg-white px-3 py-2 text-sm text-plum focus:border-roseDeep focus:outline-none dark:border-rose/25 dark:bg-nightCard dark:text-nightText';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-plum/10 bg-white p-5 dark:border-rose/15 dark:bg-nightCard">
      <h3 className="font-semibold text-plum dark:text-nightText">Add collection</h3>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="cat-name">
          Collection name *
        </label>
        <input id="cat-name" className={field} value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="cat-subtitle">
          Subtitle <span className="text-plum/50 dark:text-nightMuted">(e.g. “Flowers that never fade.”)</span>
        </label>
        <input id="cat-subtitle" className={field} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="cat-desc">
          Description
        </label>
        <textarea
          id="cat-desc"
          className={field}
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="cat-order">
          Display order <span className="text-plum/50 dark:text-nightMuted">(lower = higher on page)</span>
        </label>
        <input
          id="cat-order"
          type="number"
          min={1}
          className={field}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
        />
      </div>
      <ImageUploader
        label="Collection image *"
        preview={preview}
        fileName={image?.name}
        onSelect={setImage}
        onClear={() => setImage(null)}
        busy={busy}
      />
      {error && <p className="text-sm text-roseDeep dark:text-roseLight">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? 'Uploading & saving…' : 'Add collection'}
      </button>
    </form>
  );
}