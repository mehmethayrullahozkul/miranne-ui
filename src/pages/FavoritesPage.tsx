import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { PageTitle } from '../components/PageTitle';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { PRODUCTS_PER_PAGE, ROUTES } from '../constants/app';
import { useFavorites } from '../context/FavoritesContext';
import { useRuntime } from '../context/RuntimeContext';
import { content } from '../content/storefrontContent';
import { useApp } from '../hooks/useApp';
import { useLogin } from '../hooks/useLogin';
import type { PageResult, Product } from '../models';
import { pageFrom } from '../utils/catalog';
import { loadGuestFavorites } from '../utils/guestFavorites';
import { queryOf } from '../utils/routes';

const favoritesRoute = (page: number) => (page ? `${ROUTES.FAVORITES}?page=${page + 1}` : ROUTES.FAVORITES);

export function FavoritesPage() {
  const { user, route, replaceRoute } = useApp();
  const { services } = useRuntime();
  const login = useLogin();
  const { count: savedCount, error: favoritesError, isFavorite, savedChanges } = useFavorites();
  const [result, setResult] = useState<PageResult<Product> | null>(null);
  const [loadError, setLoadError] = useState('');
  const page = pageFrom(queryOf(route));

  // Favori eklenip çıkarılınca sayfa yeniden yüklenir; boşalan yere sonraki sayfanın ürünü gelir.
  useEffect(() => {
    let active = true;
    const load = user
      ? services.favorites.list(page, PRODUCTS_PER_PAGE)
      : loadGuestFavorites(services.catalog).then((products) => ({ content: products, page: 0, size: products.length, totalElements: products.length, totalPages: 1 }));
    load
      .then((loaded) => {
        if (!active) return;
        // Son sayfadaki son favori çıkarıldıysa bir önceki sayfaya dönülür.
        if (page > 0 && page >= loaded.totalPages) replaceRoute(favoritesRoute(Math.max(0, loaded.totalPages - 1)));
        else { setResult(loaded); setLoadError(''); }
      })
      .catch((caught) => { if (active) setLoadError(caught instanceof Error ? caught.message : 'Favoriler yüklenemedi.'); });
    return () => { active = false; };
  }, [page, replaceRoute, savedChanges, services, user]);

  const error = favoritesError || loadError;
  const products = result?.content.filter((product) => isFavorite(product.id)) ?? [];
  // Misafirin satıştan kalkmış favorileri sayılmaz.
  const count = user ? savedCount : result && products.length;
  return (
    <main className="account-page">
      <PageTitle title="Favorilerim" subtitle={count === null ? undefined : `${count} ürün`} />
      {!user && <p>{content.favorites.guestText} <button type="button" className="text-link" onClick={login}>{content.auth.loginAction}</button></p>}
      {error ? <p className="page-error" role="alert">{error}</p>
        : !result || count === null ? <ProductGridSkeleton />
        : count === 0 ? <EmptyState title="Henüz favoriniz yok" text="Beğendiğiniz ürünlerin üzerindeki kalbe dokunun, burada toplansınlar." actionLabel="Ürünlere bak" actionRoute={ROUTES.PRODUCTS} />
        : <><ProductGrid products={products} /><Pagination page={result.page} totalPages={result.totalPages} routeOf={favoritesRoute} /></>}
    </main>
  );
}
