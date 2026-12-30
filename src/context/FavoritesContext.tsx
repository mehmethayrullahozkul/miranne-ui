import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { content } from '../content/storefrontContent';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { moveGuestFavorites, readGuestFavorites, saveGuestFavorite } from '../utils/guestFavorites';
import { useRuntime } from './RuntimeContext';
import { useToast } from './ToastContext';

interface FavoritesContextValue {
  /** null: hesaptaki favoriler yükleniyor ya da yüklenemedi. */
  count: number | null;
  /** Kaydedilen her eklemede ve çıkarmada artar; favori listesini gösteren sayfa buna göre yenilenir. */
  savedChanges: number;
  error: string;
  isFavorite: (productId: string) => boolean;
  toggle: (product: Product) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { services } = useRuntime();
  const { data, user } = useApp();
  const showToast = useToast();
  const [ids, setIds] = useState<ReadonlySet<string> | null>(null);
  const [savedChanges, setSavedChanges] = useState(0);
  const [error, setError] = useState('');
  const pending = useRef(new Set<string>());
  const copy = data?.content.products;
  const userId = user?.id;

  useEffect(() => {
    setError('');
    if (!userId) { setIds(new Set(readGuestFavorites())); return; }
    setIds(null);
    let active = true;
    const load = async () => {
      const saved = await services.favorites.productIds();
      if (!readGuestFavorites().length) return saved;
      try { return [...saved, ...await moveGuestFavorites(services, saved)]; }
      catch { showToast(content.favorites.moveError, { tone: 'error' }); return services.favorites.productIds(); }
      finally { setSavedChanges((current) => current + 1); }
    };
    load()
      .then((loaded) => { if (active) setIds(new Set(loaded)); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Favoriler yüklenemedi.'); });
    return () => { active = false; };
  }, [services, showToast, userId]);

  const save = useCallback(async (product: Product, favorite: boolean) => {
    if (pending.current.has(product.id)) return;
    pending.current.add(product.id);
    const apply = (value: boolean) => setIds((current) => current && new Set(value ? [...current, product.id] : [...current].filter((id) => id !== product.id)));
    apply(favorite);
    try {
      if (!userId) saveGuestFavorite(product.id, favorite);
      else if (favorite) await services.favorites.add(product.id); else await services.favorites.remove(product.id);
      setSavedChanges((current) => current + 1);
      if (favorite) showToast(copy?.favoriteAdded ?? '');
      else showToast(copy?.favoriteRemoved ?? '', { actionLabel: copy?.undo, onAction: () => void save(product, true) });
    } catch (caught) {
      apply(!favorite);
      showToast(caught instanceof Error ? caught.message : copy?.favoriteError ?? '', { tone: 'error' });
    } finally { pending.current.delete(product.id); }
  }, [copy, services.favorites, showToast, userId]);

  const value = useMemo<FavoritesContextValue>(() => ({
    count: ids && ids.size, savedChanges, error,
    isFavorite: (productId) => ids?.has(productId) ?? false,
    toggle: (product) => {
      if (ids) void save(product, !ids.has(product.id));
      else if (error) showToast(error, { tone: 'error' });
    },
  }), [error, ids, save, savedChanges, showToast]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites, FavoritesProvider içinde kullanılmalıdır.');
  return context;
}
