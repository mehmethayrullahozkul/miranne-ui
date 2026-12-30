import { useMemo } from 'react';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { CategoryTabs } from '../components/CategoryTabs';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { FEATURED_LIMIT, MAX_KEYWORD_LENGTH, ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useDebounced } from '../hooks/useDebounced';
import { useProducts } from '../hooks/useProducts';
import { activeFilterCount, productQuery, readFilters, searchRoute, type CatalogFilters } from '../utils/catalog';
import { queryOf } from '../utils/routes';

export function SearchPage() {
  const { data, route, replaceRoute } = useApp();
  // Aranan kelime, süzgeçler ve sayfa adreste tutulur: üründen geri dönünce arama kaybolmaz.
  const filters = useMemo(() => readFilters(route), [route]);
  const query = (queryOf(route).get('q') ?? '').slice(0, MAX_KEYWORD_LENGTH);
  const typed = query.trim();
  const keyword = useDebounced(typed);
  const minPrice = useDebounced(filters.minPrice);
  const maxPrice = useDebounced(filters.maxPrice);
  // Henüz bir şey aranmadıysa öne çıkan ürünler önerilir.
  const { page: result, loading, error } = useProducts(keyword ? { keyword, ...productQuery({ ...filters, minPrice, maxPrice }) } : { featured: true, size: FEATURED_LIMIT });
  if (!data) return null;
  const copy = data.content.search;
  const { products } = data.content;
  const waiting = loading || keyword !== typed;
  const filtered = activeFilterCount(filters) > 0;
  const change = (changes: Partial<CatalogFilters>) => replaceRoute(searchRoute(query, { ...filters, page: 0, ...changes }));
  const clear = () => replaceRoute(searchRoute(query, { sort: filters.sort }));

  return (
    <main className="search-page">
      <DocumentTitle title={typed ? `“${typed}”` : copy.title} />
      <h1 className="visually-hidden">{copy.title}</h1>
      <div className="search-field"><Icon name="search" size={20} /><input type="search" autoFocus maxLength={MAX_KEYWORD_LENGTH} value={query} onChange={(event) => replaceRoute(searchRoute(event.target.value, { ...filters, page: 0 }))} aria-label={copy.placeholder} placeholder={copy.placeholder} /></div>
      <p className="visually-hidden" role="status">{typed && !waiting && result && !error ? (result.totalElements ? `${result.totalElements} ${copy.resultSuffix}` : copy.noResult) : ''}</p>
      {!typed && <CategoryTabs />}
      {typed && (filtered || result?.totalElements !== 0) && (
        <>
          <div className="page-title"><h2>“{typed}”</h2>{!waiting && result && <p>{result.totalElements} {copy.resultSuffix}</p>}</div>
          <CatalogToolbar filters={filters} onChange={change} onClear={clear} />
        </>
      )}
      {waiting ? <ProductGridSkeleton />
        : error || !result ? <p className="page-error" role="alert">{error}</p>
        : !typed ? result.content.length > 0 && <section><div className="section-heading"><h2>{data.content.home.collectionTitle}</h2></div><ProductGrid products={result.content} aboveFold /></section>
        : result.totalElements ? (
          <section>
            <ProductGrid products={result.content} aboveFold />
            <Pagination page={result.page} totalPages={result.totalPages} routeOf={(page) => searchRoute(query, { ...filters, page })} />
          </section>
        )
        : filtered ? <EmptyState title={products.noMatch} text={products.noMatchHint} actionLabel={products.clearFilters} onAction={clear} />
        : <EmptyState title={copy.noResult} text={copy.noResultHint} actionLabel={products.showAll} actionRoute={ROUTES.PRODUCTS} />}
    </main>
  );
}
