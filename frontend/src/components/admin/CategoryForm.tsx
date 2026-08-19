import { useState } from 'react';
import { createCategory, updateCategory } from '../../services/categories';
import type { Category } from '../../types';
import { useAutoClearError } from '../../hooks/useAutoClearError';

export default function CategoryForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Category;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useAutoClearError(error, setError);
  const editing = Boolean(initial);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    setBusy(true);
    try {
      if (initial) {
        await updateCategory(initial.id, name.trim());
      } else {
        await createCategory(name.trim());
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the category.');
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full rounded-lg border border-plum/20 bg-white px-3 py-2 text-sm text-plum focus:border-roseDeep focus:outline-none dark:border-rose/25 dark:bg-nightCard dark:text-nightText';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-plum/10 bg-white p-5 dark:border-rose/15 dark:bg-nightCard">
      <h3 className="font-semibold text-plum dark:text-nightText">{editing ? 'Edit category' : 'Add category'}</h3>
      <div>
        <label className="mb-1 block text-xs font-medium text-plum/70 dark:text-nightMuted" htmlFor="cat-name">
          Category name *
        </label>
        <input
          id="cat-name"
          className={field}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Handmade Flowers"
          required
        />
      </div>
      {error && <p className="text-sm text-roseDeep dark:text-roseLight">{error}</p>}
      <div className="flex gap-3">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-outline flex-1" disabled={busy}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary flex-1" disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add category'}
        </button>
      </div>
    </form>
  );
}