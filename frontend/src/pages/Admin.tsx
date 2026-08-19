import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Home, Plus, Trash2, Pencil, Sun, Moon, ChevronDown, Package, Folder, Image } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import { isAdmin } from '../services/admin';
import { fetchCategories, createCategory, deleteCategory } from '../services/categories';
import { fetchProducts, deleteProductPermanently } from '../services/products';
import type { Category, Product } from '../types';
import { formatPrice } from '../lib/config';
import CategoryForm from '../components/admin/CategoryForm';
import ProductForm from '../components/admin/ProductForm';
import SiteImagesAdmin from '../components/admin/SiteImagesAdmin';
import ConfirmDialog from '../components/admin/ConfirmDialog';
import { useTheme } from '../lib/theme';
import { useAutoClearError } from '../hooks/useAutoClearError';

type Notice = { kind: 'success' | 'error'; text: string } | null;

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [granted, setGranted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [toDelete, setToDelete] = useState<{ kind: 'category' | 'product'; id: string; name: string } | null>(null);
  const [openSection, setOpenSection] = useState<'categories' | 'products' | 'display'>('categories');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const success = useCallback((text: string) => setNotice({ kind: 'success', text }), []);
  const fail = useCallback((text: string) => setNotice({ kind: 'error', text }), []);

  const refresh = useCallback(async () => {
    const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
    setCategories(cats);
    setProducts(prods);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }
    supabase!.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: sub } = supabase!.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setGranted(false);
      return;
    }
    isAdmin(session.user).then(setGranted);
  }, [session]);

  useEffect(() => {
    if (granted) refresh().catch(() => fail('Could not load data. Please refresh.'));
  }, [granted, refresh, fail]);

  const handleLogout = async () => {
    await supabase!.auth.signOut();
    setSession(null);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      if (toDelete.kind === 'category') {
        await deleteCategory(toDelete.id);
        success('Category deleted');
      } else {
        await deleteProductPermanently(toDelete.id);
        success('Product deleted');
      }
      setToDelete(null);
      await refresh();
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'We couldn’t delete the item. Please try again.',
      });
    }
  };

  const requestCategoryDelete = (c: Category) => {
    const count = products.filter((p) => p.category_id === c.id).length;
    if (count > 0) {
      setNotice({
        kind: 'error',
        text: `“${c.name}” contains ${count} product(s). Delete or move those products before deleting this category.`,
      });
      return;
    }
    setToDelete({ kind: 'category', id: c.id, name: c.name });
  };

  const createDefaultCategory = async () => {
    try {
      await createCategory('Handmade Flowers');
      success('Default category created');
      await refresh();
    } catch {
      fail('Could not create the default category. Please try again.');
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <Shell>
        <div className="rounded-2xl border border-plum/10 bg-white p-8 text-center dark:border-rose/15 dark:bg-nightCard">
          <h1 className="font-serif text-3xl text-plum dark:text-nightText">Admin needs configuration</h1>
          <p className="mt-3 text-plum/80 dark:text-nightMuted">
            Set <code className="rounded bg-blush px-1.5 py-0.5 dark:bg-nightSurface">VITE_SUPABASE_URL</code> and{' '}
            <code className="rounded bg-blush px-1.5 py-0.5 dark:bg-nightSurface">VITE_SUPABASE_ANON_KEY</code> in{' '}
            <code className="rounded bg-blush px-1.5 py-0.5 dark:bg-nightSurface">.env</code>, then reload.
          </p>
        </div>
      </Shell>
    );
  }

  if (checking) {
    return (
      <Shell>
        <p className="py-20 text-center text-plum/80 dark:text-nightMuted">Checking…</p>
      </Shell>
    );
  }

  if (!session) {
    return (
      <Shell>
        <Login />
      </Shell>
    );
  }

  if (!granted) {
    return (
      <Shell>
        <div className="rounded-2xl border border-plum/10 bg-white p-8 text-center dark:border-rose/15 dark:bg-nightCard">
          <h1 className="font-serif text-3xl text-plum dark:text-nightText">Not an admin</h1>
          <p className="mt-3 text-plum/80 dark:text-nightMuted">
            This account isn’t in the admin list. Ask the site owner to add your email to the{' '}
            <code className="rounded bg-blush px-1.5 py-0.5 dark:bg-nightSurface">admins</code> table.
          </p>
          <button onClick={handleLogout} className="btn-outline mt-6">
            Sign out
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell onLogout={handleLogout} user={session.user}>
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-serif text-4xl text-plum dark:text-nightText">Manage your collection</h1>
          <p className="mt-1 text-sm text-plum/70 dark:text-nightMuted">Open a section to view or edit it.</p>
        </div>
        <p className="hidden font-serif text-3xl sm:block" aria-hidden>🌸</p>
      </header>

      {notice && (
        <div
          role="status"
          className={`mb-6 rounded-xl px-4 py-3 text-sm ${
            notice.kind === 'success' ? 'bg-sage/25' : 'bg-rose/25'
          } text-plum/90 dark:text-nightText`}
        >
          {notice.text}
        </div>
      )}

      <div className="space-y-3">
        {/* ---------------- Categories ---------------- */}
        <AdminSection
          title="Category"
          icon={<Folder size={18} className="text-roseDeep dark:text-roseLight" />}
          count={categories.length}
          open={openSection === 'categories'}
          onToggle={() => setOpenSection(openSection === 'categories' ? 'products' : 'categories')}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-plum/70 dark:text-nightMuted">Categories</h3>
            <button
              onClick={() => {
                setEditingCategory(null);
                setShowCategoryForm((v) => !v);
              }}
              className="btn-primary"
              aria-expanded={showCategoryForm}
            >
              <Plus size={16} /> Add Category
            </button>
          </div>

          {editingCategory ? (
            <CategoryForm
              key={editingCategory.id}
              initial={editingCategory}
              onSaved={() => {
                setEditingCategory(null);
                success('Category updated');
                refresh();
              }}
              onCancel={() => setEditingCategory(null)}
            />
          ) : showCategoryForm ? (
            <CategoryForm
              onSaved={() => {
                setShowCategoryForm(false);
                success('Category added');
                refresh();
              }}
            />
          ) : null}

          <div className="mt-4 space-y-2">
            {categories.length === 0 ? (
<div className="space-y-4">
                <p className="rounded-2xl border border-dashed border-plum/20 bg-white/60 px-4 py-6 text-center text-sm text-plum/70 dark:border-rose/20 dark:bg-nightCard/60 dark:text-nightMuted">
                  No categories yet.
                </p>
                <button onClick={createDefaultCategory} className="btn-outline">
                  Create default category “Handmade Flowers”
                </button>
              </div>
            ) : (
              categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-2xl border border-plum/10 bg-white p-3 dark:border-rose/15 dark:bg-nightCard"
                >
                  <p className="min-w-0 flex-1 truncate font-medium text-plum dark:text-nightText">{c.name}</p>
                  <button
                    onClick={() => setEditingCategory(c)}
                    aria-label={`Edit ${c.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-plum/60 transition-colors hover:bg-blush hover:text-roseDeep dark:text-nightMuted dark:hover:bg-nightSurface dark:hover:text-roseLight"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => requestCategoryDelete(c)}
                    aria-label={`Delete ${c.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-plum/60 transition-colors hover:bg-roseDeep hover:text-white dark:text-nightMuted"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </AdminSection>

        {/* ---------------- Products ---------------- */}
        <AdminSection
          title="Product"
          icon={<Package size={18} className="text-roseDeep dark:text-roseLight" />}
          count={products.length}
          open={openSection === 'products'}
          onToggle={() => setOpenSection(openSection === 'products' ? 'display' : 'products')}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-plum/70 dark:text-nightMuted">Products</h3>
            <button
              onClick={() => {
                setEditingProduct(null);
                setShowProductForm((v) => !v);
              }}
              className="btn-primary"
              aria-expanded={showProductForm}
            >
              <Plus size={16} /> Add Product
            </button>
          </div>

          {editingProduct ? (
            <ProductForm
              key={editingProduct.id}
              categories={categories}
              initial={editingProduct}
              onSaved={() => {
                setEditingProduct(null);
                success('Product updated');
                refresh();
              }}
              onCancel={() => setEditingProduct(null)}
            />
          ) : showProductForm ? (
            <ProductForm
              categories={categories}
              defaultCategoryId={expandedCategory ?? undefined}
              onSaved={() => {
                setShowProductForm(false);
                success('Product added');
                refresh();
              }}
            />
          ) : null}

          <div className="mt-4 space-y-2">
            {categories.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-plum/20 bg-white/60 px-4 py-6 text-center text-sm text-plum/70 dark:border-rose/20 dark:bg-nightCard/60 dark:text-nightMuted">
                Add a category first, then add products to it.
              </p>
            ) : (
              categories.map((c) => {
                const catProducts = products.filter((p) => p.category_id === c.id);
                const open = expandedCategory === c.id;
                return (
                  <div
                    key={c.id}
                    className="overflow-hidden rounded-2xl border border-plum/10 bg-white dark:border-rose/15 dark:bg-nightCard"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedCategory(open ? null : c.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left"
                    >
                      <span className="min-w-0 flex-1 truncate font-medium text-plum dark:text-nightText">
                        {c.name}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-plum/60 dark:text-nightMuted">
                        {catProducts.length} product{catProducts.length === 1 ? '' : 's'}
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                      </span>
                    </button>

                    {open && (
                      <div className="space-y-2 border-t border-plum/5 px-3 py-2 dark:border-rose/10">
                        {catProducts.length === 0 ? (
                          <p className="py-3 text-center text-sm text-plum/60 dark:text-nightMuted">
                            No products in this category yet.
                          </p>
                        ) : (
                          catProducts.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center gap-3 rounded-xl border border-plum/10 bg-white p-2.5 dark:border-rose/15 dark:bg-nightCard"
                            >
                              <img src={p.image_url} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-plum dark:text-nightText">{p.name}</p>
                                <p className="truncate text-xs text-plum/70 dark:text-nightMuted">
                                  {formatPrice(p.price)}
                                  <span className={p.available ? 'text-sage' : 'text-roseDeep dark:text-roseLight'}>
                                    {p.available ? ' · available' : ' · unavailable'}
                                  </span>
                                </p>
                              </div>
                              <button
                                onClick={() => setEditingProduct(p)}
                                aria-label={`Edit ${p.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-plum/60 transition-colors hover:bg-blush hover:text-roseDeep dark:text-nightMuted dark:hover:bg-nightSurface dark:hover:text-roseLight"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => setToDelete({ kind: 'product', id: p.id, name: p.name })}
                                aria-label={`Delete ${p.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-plum/60 transition-colors hover:bg-roseDeep hover:text-white dark:text-nightMuted"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </AdminSection>

        {/* ---------------- Page / Display ---------------- */}
        <AdminSection
          title="Page / Display"
          icon={<Image size={18} className="text-roseDeep dark:text-roseLight" />}
          open={openSection === 'display'}
          onToggle={() => setOpenSection(openSection === 'display' ? 'categories' : 'display')}
        >
          <p className="mb-4 text-sm text-plum/70 dark:text-nightMuted">
            These images appear on the public website. Uploading a new one replaces the old image.
          </p>
          <SiteImagesAdmin onChanged={success} onError={fail} />
        </AdminSection>
      </div>

      {toDelete && (
        <ConfirmDialog
          title={`Delete “${toDelete.name}”?`}
          message={
            toDelete.kind === 'category'
              ? 'This category contains no products. This action cannot be undone.'
              : 'This will permanently delete the product and its image from Cloudinary. This action cannot be undone.'
          }
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </Shell>
  );
}

function AdminSection({
  title,
  icon,
  count,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count?: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-plum/10 bg-white dark:border-rose/15 dark:bg-nightCard">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3 font-semibold text-plum dark:text-nightText">
          {icon}
          {title}
        </span>
        <span className="flex items-center gap-3">
          {count !== undefined && (
            <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-medium text-plum/80 dark:bg-nightSurface dark:text-nightMuted">
              {count}
            </span>
          )}
          <ChevronDown
            size={18}
            className={`text-plum/50 transition-transform dark:text-nightMuted ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
      {open && (
        <div className="border-t border-plum/5 px-5 pb-5 pt-4 dark:border-rose/10">{children}</div>
      )}
    </section>
  );
}

function Shell({
  children,
  onLogout,
  user,
}: {
  children: React.ReactNode;
  onLogout?: () => void;
  user?: User;
}) {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen bg-[#F5F3F0] dark:bg-night">
      <header className="border-b border-plum/10 bg-white dark:border-rose/15 dark:bg-nightCard">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="leading-tight">
            <p className="font-serif text-lg text-plum dark:text-nightText">Bloom by Bitisha</p>
            <p className="text-[10px] uppercase tracking-[0.28em] text-plum/70 dark:text-nightMuted">Admin</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-plum/20 text-plum/70 hover:text-roseDeep dark:border-rose/30 dark:text-nightText"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            {user && <p className="hidden text-xs text-plum/70 dark:text-nightMuted sm:block">{user.email}</p>}
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 text-sm text-plum/80 hover:text-roseDeep dark:text-nightMuted"
              >
                <LogOut size={15} /> Sign out
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-plum/80 hover:text-roseDeep dark:text-nightMuted"
            >
              <Home size={15} /> View website
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useAutoClearError(error, setError);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { error } = await supabase!.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Check your email and password.');
    } finally {
      setBusy(false);
    }
  };

  const field =
    'w-full rounded-lg border border-plum/20 bg-white px-3 py-2 text-sm text-plum focus:border-roseDeep focus:outline-none dark:border-rose/25 dark:bg-nightCard dark:text-nightText';

  return (
    <div className="mx-auto max-w-sm rounded-2xl border border-plum/10 bg-white p-8 dark:border-rose/15 dark:bg-nightCard">
      <p className="text-[10px] uppercase tracking-[0.28em] text-roseDeep dark:text-roseLight">Bloom by Bitisha</p>
      <h1 className="mt-2 font-serif text-3xl text-plum dark:text-nightText">Admin</h1>
      <p className="mt-2 text-sm text-plum/70 dark:text-nightMuted">Manage the Bloom by Bitisha collection.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-plum/80 dark:text-nightMuted" htmlFor="admin-email">
            Email
          </label>
          <input id="admin-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-plum/80 dark:text-nightMuted" htmlFor="admin-password">
            Password
          </label>
          <input id="admin-password" type="password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {error && <p className="text-sm text-roseDeep dark:text-roseLight">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}