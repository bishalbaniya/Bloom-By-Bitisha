import { useState } from 'react';
import type { Category } from '../../types';
import { createProduct } from '../../services/products';
import { cloudinaryFolders, deleteCloudinaryAsset, uploadToCloudinary } from '../../lib/cloudinary';
import { useImagePreview } from '../../hooks/useImagePreview';
import ImageUploader from './ImageUploader';

export default function ProductForm({
  categories,
  onAdded,
}: {
  categories: Category[];
  onAdded: () => void;
}) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [available, setAvailable] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = useImagePreview(image, null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Product name is required.');
    if (!categoryId) return setError('Choose a category.');
    if (price === '' || Number(price) < 0 || !Number.isFinite(Number(price))) {
      return setError('Enter a valid non-negative price.');
    }
    if (!image) return setError('Choose an image.');

    setBusy(true);
    try {
      const uploaded = await uploadToCloudinary(image, cloudinaryFolders.products);
      try {
        await createProduct({
          category_id: categoryId,
          name: name.trim(),
          price: Number(price),
          image_url: uploaded.secure_url,
          cloudinary_public_id: uploaded.public_id,
          description: description.trim(),
          available,
        });
      } catch (err) {
        await deleteCloudinaryAsset(uploaded.public_id).catch(() => {});
        throw err;
      }
      setName('');
      setPrice('');
      setDescription('');
      setImage(null);
      setAvailable(true);
      onAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add product.');
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full rounded-lg border border-plum/20 bg-white px-3 py-2 text-sm text-plum focus:border-roseDeep focus:outline-none dark:border-rose/25 dark:bg-nightCard dark:text-nightText';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-plum/10 bg-white p-5 dark:border-rose/15 dark:bg-nightCard">
      <h3 className="font-semibold text-plum dark:text-nightText">Add product</h3>
      <ImageUploader
        label="Product image *"
        preview={preview}
        fileName={image?.name}
        onSelect={setImage}
        onClear={() => setImage(null)}
        busy={busy}
      />
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="prod-name">
          Product name *
        </label>
        <input id="prod-name" className={field} value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="prod-cat">
          Category *
        </label>
        <select
          id="prod-cat"
          className={field}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="prod-price">
          Price (Rs.) *
        </label>
        <input
          id="prod-price"
          type="number"
          min={0}
          step="1"
          className={field}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="350"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="prod-desc">
          Description
        </label>
        <textarea
          id="prod-desc"
          className={field}
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-plum/80 dark:text-nightText">
        <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
        Available for ordering
      </label>
      {error && <p className="text-sm text-roseDeep dark:text-roseLight">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? 'Uploading & saving…' : 'Add product'}
      </button>
    </form>
  );
}