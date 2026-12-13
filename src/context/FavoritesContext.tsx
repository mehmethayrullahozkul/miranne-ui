import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { useRuntime } from './RuntimeContext';
import { useToast } from './ToastContext';

interface FavoritesContextValue {
  /** null: giriş yapılmadı, yükleniyor ya da yüklenemedi. */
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
  const { data, user, loginUser } = useApp();
  const showToast = useToast();
  const [ids, setIds] = useState<ReadonlySet<string> | null>(null);
  const [savedChanges, setSavedChanges] = useState(0);
  const [error, setError] = useState('');
  const pending = useRef(new Set<string>());
  const copy = data?.content.products;
  const loginLabel = data?.content.auth.loginAction;
  const userId = user?.id;

  useEffect(() => {
    setIds(null); setError('');
    if (!userId) return;
    let active = true;
    services.favorites.productIds()
      .then((loaded) => { if (active) setIds(new Set(loaded)); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Favoriler yüklenemedi.'); });
    return () => { active = false; };
  }, [services.favorites, userId]);

  const save = useCallback(async (product: Product, favorite: boolean) => {
    if (pending.current.has(product.id)) return;
    pending.current.add(product.id);
    const apply = (value: boolean) => setIds((current) => current && new Set(value ? [...current, product.id] : [...current].filter((id) => id !== product.id)));
    apply(favorite);
    try {
      if (favorite) await services.favorites.add(product.id); else await services.favorites.remove(product.id);
      setSavedChanges((current) => current + 1);
      if (favorite) showToast(copy?.favoriteAdded ?? '');
      else showToast(copy?.favoriteRemoved ?? '', { actionLabel: copy?.undo, onAction: () => void save(product, true) });
    } catch (caught) {
      apply(!favorite);
      showToast(caught instanceof Error ? caught.message : copy?.favoriteError ?? '', { tone: 'error' });
    } finally { pending.current.delete(product.id); }
  }, [copy, services.favorites, showToast]);

  const value = useMemo<FavoritesContextValue>(() => ({
    count: ids && ids.size, savedChanges, error,
    isFavorite: (productId) => ids?.has(productId) ?? false,
    toggle: (product) => {
      if (!userId) {
        showToast(copy?.favoriteLogin ?? '', { actionLabel: loginLabel, onAction: () => { loginUser().catch((caught) => showToast(caught instanceof Error ? caught.message : copy?.favoriteError ?? '', { tone: 'error' })); } });
      } else if (ids) void save(product, !ids.has(product.id));
      else if (error) showToast(error, { tone: 'error' });
    },
  }), [copy, error, ids, loginLabel, loginUser, save, savedChanges, showToast, userId]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites, FavoritesProvider içinde kullanılmalıdır.');
  return context;
}
