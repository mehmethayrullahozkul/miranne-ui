import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { PRODUCTS_PER_PAGE, ROUTES } from '../constants/app';
import { useFavorites } from '../context/FavoritesContext';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { PageResult, Product } from '../models';
import { pageFrom } from '../utils/catalog';

const favoritesRoute = (page: number) => (page ? `${ROUTES.FAVORITES}?page=${page + 1}` : ROUTES.FAVORITES);

export function FavoritesPage() {
  const { user, route, navigate, replaceRoute } = useApp();
  const { services } = useRuntime();
  const { count, error: favoritesError, isFavorite, savedChanges } = useFavorites();
  const [result, setResult] = useState<PageResult<Product> | null>(null);
  const [loadError, setLoadError] = useState('');
  const page = pageFrom(new URLSearchParams(route.split('?')[1] ?? ''));

  // Favori eklenip çıkarılınca sayfa yeniden yüklenir; boşalan yere sonraki sayfanın ürünü gelir.
  useEffect(() => {
    if (!user) return;
    let active = true;
    services.favorites.list(page, PRODUCTS_PER_PAGE)
      .then((loaded) => {
        if (!active) return;
        // Son sayfadaki son favori çıkarıldıysa bir önceki sayfaya dönülür.
        if (page > 0 && page >= loaded.totalPages) replaceRoute(favoritesRoute(Math.max(0, loaded.totalPages - 1)));
        else { setResult(loaded); setLoadError(''); }
      })
      .catch((caught) => { if (active) setLoadError(caught instanceof Error ? caught.message : 'Favoriler yüklenemedi.'); });
    return () => { active = false; };
  }, [page, replaceRoute, savedChanges, services.favorites, user]);

  if (!user) return <AccountGate title="Favorilerim" text="Favorileriniz hesabınızda saklanır." onLogin={() => navigate(ROUTES.LOGIN)} />;
  const error = favoritesError || loadError;
  const products = result?.content.filter((product) => isFavorite(product.id)) ?? [];
  return (
    <main className="account-page">
      <PageTitle title="Favorilerim" subtitle={count === null ? undefined : `${count} ürün`} />
      {error ? <p className="page-error" role="alert">{error}</p>
        : !result || count === null ? <ProductGridSkeleton />
        : count === 0 ? <EmptyState title="Henüz favoriniz yok" text="Beğendiğiniz ürünlerin üzerindeki kalbe dokunun, burada toplansınlar." actionLabel="Ürünlere bak" onAction={() => navigate(ROUTES.PRODUCTS)} />
        : <><ProductGrid products={products} /><Pagination page={result.page} totalPages={result.totalPages} onOpen={(next) => navigate(favoritesRoute(next))} /></>}
    </main>
  );
}
