import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Home, Plus, Trash2, LayoutGrid, Package, Image as ImageIcon, Sun, Moon } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import { isAdmin } from '../services/admin';
import { fetchCategories, deleteCategoryPermanently } from '../services/categories';
import { fetchProducts, deleteProductPermanently } from '../services/products';
import { fetchSiteContent } from '../services/siteContent';
import type { Category, Product } from '../types';
import { formatPrice } from '../lib/config';
import CategoryForm from '../components/admin/CategoryForm';
import ProductForm from '../components/admin/ProductForm';
import SiteImagesAdmin from '../components/admin/SiteImagesAdmin';
import ConfirmDialog from '../components/admin/ConfirmDialog';
import { useTheme } from '../lib/theme';

type Notice = { kind: 'success' | 'error'; text: string } | null;

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [granted, setGranted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [siteImageCount, setSiteImageCount] = useState(0);
  const [notice, setNotice] = useState<Notice>(null);
  const [toDelete, setToDelete] = useState<{ kind: 'category' | 'product'; id: string; name: string } | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const success = useCallback((text: string) => setNotice({ kind: 'success', text }), []);
  const fail = useCallback((text: string) => setNotice({ kind: 'error', text }), []);

  const refresh = useCallback(async () => {
    const [cats, prods, site] = await Promise.all([
      fetchCategories(),
      fetchProducts(),
      fetchSiteContent().catch(() => ({})),
    ]);
    setCategories(cats);
    setProducts(prods);
    setSiteImageCount(Object.values(site).filter((s) => s.image_url).length);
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
    setDeleting(true);
    try {
      if (toDelete.kind === 'category') {
        await deleteCategoryPermanently(toDelete.id);
        success('Collection deleted');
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
    } finally {
      setDeleting(false);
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

  const categoryProductCount = (id: string) => products.filter((p) => p.category_id === id).length;
  const affectedProducts = (id: string) =>
    products.filter((p) => p.category_id === id).map((p) => p.name);
  const uploadedImages = products.filter((p) => p.cloudinary_public_id).length
    + categories.filter((c) => c.cloudinary_public_id).length
    + siteImageCount;

  const categoryThumb = (c: Category) =>
    c.image_url || products.find((p) => p.category_id === c.id)?.image_url;

  return (
    <Shell onLogout={handleLogout} user={session.user}>
      <header className="mb-8">
        <h1 className="font-serif text-4xl text-plum dark:text-nightText">Dashboard</h1>
        <p className="mt-1 text-sm text-plum/70 dark:text-nightMuted">Manage your collection.</p>
      </header>

      {notice && (
        <div
          role="status"
          className={`mb-6 rounded-xl px-4 py-3 text-sm ${
            notice.kind === 'success'
              ? 'bg-sage/25 text-plum/90 dark:text-nightText'
              : 'bg-rose/25 text-plum/90 dark:text-nightText'
          }`}
        >
          {notice.text}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Overview">
        <Stat icon={<LayoutGrid size={18} />} label="Categories" value={categories.length} />
        <Stat icon={<Package size={18} />} label="Products" value={products.length} />
        <Stat icon={<ImageIcon size={18} />} label="Uploaded images" value={uploadedImages} />
      </section>

      <section className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => setCategoryOpen((v) => !v)} className="btn-primary" aria-expanded={categoryOpen}>
          <Plus size={16} /> Add Collection
        </button>
        <button onClick={() => setProductOpen((v) => !v)} className="btn-primary" aria-expanded={productOpen}>
          <Plus size={16} /> Add Product
        </button>
      </section>

      {categoryOpen && (
        <section className="mt-6">
          <CategoryForm
            onAdded={() => {
              setCategoryOpen(false);
              success('Collection added');
              refresh();
            }}
          />
        </section>
      )}

      {productOpen && (
        <section className="mt-6">
          <ProductForm
            categories={categories}
            onAdded={() => {
              setProductOpen(false);
              success('Product added');
              refresh();
            }}
          />
        </section>
      )}

      <section className="mt-10">
        <SectionTitle icon={<LayoutGrid size={16} />} title={`Collections (${categories.length})`} />
        {categories.length === 0 ? (
          <Empty>No collections yet. Add your first collection above.</Empty>
        ) : (
          <div className="space-y-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-2xl border border-plum/10 bg-white p-3 dark:border-rose/15 dark:bg-nightCard"
              >
                {categoryThumb(c) ? (
                  <img src={categoryThumb(c)} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blush/60 text-plum/60 dark:bg-nightSurface dark:text-nightMuted">
                    <LayoutGrid size={18} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-plum dark:text-nightText">{c.name}</p>
                  <p className="truncate text-xs text-plum/70 dark:text-nightMuted">
                    {categoryProductCount(c.id)} product{categoryProductCount(c.id) === 1 ? '' : 's'}
                    {c.subtitle ? ` · ${c.subtitle}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => setToDelete({ kind: 'category', id: c.id, name: c.name })}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-plum/60 transition-colors hover:bg-roseDeep hover:text-white dark:text-nightMuted"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle icon={<Package size={16} />} title={`Products (${products.length})`} />
        {products.length === 0 ? (
          <Empty>No products yet. Add your first product above.</Empty>
        ) : (
          <div className="space-y-2">
            {products.map((p) => {
              const cat = categories.find((c) => c.id === p.category_id);
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-plum/10 bg-white p-3 dark:border-rose/15 dark:bg-nightCard"
                >
                  <img src={p.image_url} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-plum dark:text-nightText">{p.name}</p>
                    <p className="truncate text-xs text-plum/70 dark:text-nightMuted">
                      {cat?.name ?? '—'} · {formatPrice(p.price)}
                      <span className={p.available ? 'text-sage' : 'text-roseDeep dark:text-roseLight'}>
                        {p.available ? ' · available' : ' · unavailable'}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => setToDelete({ kind: 'product', id: p.id, name: p.name })}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-plum/60 transition-colors hover:bg-roseDeep hover:text-white dark:text-nightMuted"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle icon={<ImageIcon size={16} />} title="Website images" />
        <p className="mb-4 text-sm text-plum/70 dark:text-nightMuted">
          These images appear on the public website. Uploading a new one replaces the old image.
        </p>
        <SiteImagesAdmin onChanged={success} onError={fail} />
      </section>

      {toDelete && (
        <ConfirmDialog
          title={`Delete “${toDelete.name}”?`}
          message={
            toDelete.kind === 'category'
              ? `This will permanently remove the collection${affectedProducts(toDelete.id).length > 0 ? `, its ${affectedProducts(toDelete.id).length} product(s),` : ''} and every related image from Cloudinary. This cannot be undone.`
              : 'This will permanently remove the product and its image from Cloudinary. This cannot be undone.'
          }
          items={toDelete.kind === 'category' ? affectedProducts(toDelete.id) : undefined}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
      {deleting && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-plum/40">
          <p className="rounded-2xl bg-cream px-6 py-4 text-sm text-plum dark:bg-nightCard dark:text-nightText">
            Deleting… please wait.
          </p>
        </div>
      )}
    </Shell>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-plum/10 bg-white p-4 dark:border-rose/15 dark:bg-nightCard">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blush/60 text-roseDeep dark:bg-nightSurface dark:text-roseLight">
        {icon}
      </span>
      <div>
        <p className="text-2xl font-semibold text-plum dark:text-nightText">{value}</p>
        <p className="text-xs text-plum/70 dark:text-nightMuted">{label}</p>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-plum dark:text-nightText">
      {icon}
      {title}
    </h2>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-plum/20 bg-white/60 px-4 py-6 text-center text-sm text-plum/70 dark:border-rose/20 dark:bg-nightCard/60 dark:text-nightMuted">
      {children}
    </p>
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
            <p className="text-[10px] uppercase tracking-[0.28em] text-plum/70 dark:text-nightMuted">Studio</p>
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
              <Home size={15} /> View site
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
      <h1 className="mt-2 font-serif text-3xl text-plum dark:text-nightText">Studio</h1>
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