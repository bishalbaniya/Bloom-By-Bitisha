import { useState } from 'react';
import type { Category, Product } from '../../types';
import { createProduct, updateProduct } from '../../services/products';
import { cloudinaryFolders, deleteCloudinaryAsset, uploadToCloudinary } from '../../lib/cloudinary';
import { useImagePreview } from '../../hooks/useImagePreview';
import { useAutoClearError } from '../../hooks/useAutoClearError';
import ImageUploader from './ImageUploader';

export default function ProductForm({
  categories,
  initial,
  defaultCategoryId,
  onSaved,
  onCancel,
}: {
  categories: Category[];
  initial?: Product;
  defaultCategoryId?: string;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? defaultCategoryId ?? categories[0]?.id ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [image, setImage] = useState<File | null>(null);
  const [available, setAvailable] = useState(initial?.available ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useAutoClearError(error, setError);
  const preview = useImagePreview(image, initial?.image_url);
  const editing = Boolean(initial);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Product name is required.');
    if (!categoryId) return setError('Choose a category.');
    if (price === '' || Number(price) < 0 || !Number.isFinite(Number(price))) {
      return setError('Enter a valid non-negative price.');
    }
    if (!editing && !image) return setError('Choose an image.');

    setBusy(true);
    let imageUrl = initial?.image_url ?? '';
    let publicId = initial?.cloudinary_public_id ?? null;

    try {
      if (image) {
        const uploaded = await uploadToCloudinary(image, cloudinaryFolders.products);
        imageUrl = uploaded.secure_url;
        publicId = uploaded.public_id;
      }

      const payload = {
        name: name.trim(),
        category_id: categoryId,
        price: Number(price),
        image_url: imageUrl,
        cloudinary_public_id: publicId,
        description: description.trim(),
        available,
      };

      try {
        if (initial) {
          await updateProduct(initial.id, payload);
          if (image && initial.cloudinary_public_id) {
            deleteCloudinaryAsset(initial.cloudinary_public_id).catch(() => {});
          }
        } else {
          await createProduct(payload);
        }
      } catch (err) {
        if (image && initial) await deleteCloudinaryAsset(publicId).catch(() => {});
        throw err;
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the product.');
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full rounded-lg border border-plum/20 bg-white px-3 py-2 text-sm text-plum focus:border-roseDeep focus:outline-none dark:border-rose/25 dark:bg-nightCard dark:text-nightText';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-plum/10 bg-white p-5 dark:border-rose/15 dark:bg-nightCard">
      <h3 className="font-semibold text-plum dark:text-nightText">{editing ? 'Edit product' : 'Add product'}</h3>
      <ImageUploader
        label={editing ? 'Product image' : 'Product image *'}
        preview={preview}
        fileName={image?.name ?? null}
        onSelect={setImage}
        busy={busy}
      />
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="prod-name">
          Product name *
        </label>
        <input id="prod-name" className={field} value={name} onChange={(e) => setName(e.target.value)} required />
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
      <label className="flex items-center gap-2 text-sm text-plum/80 dark:text-nightText">
        <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
        Available for ordering
      </label>
      {error && <p className="text-sm text-roseDeep dark:text-roseLight">{error}</p>}
      <div className="flex gap-3">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-outline flex-1" disabled={busy}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary flex-1" disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}
        </button>
      </div>
    </form>
  );
}