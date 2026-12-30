import { CategoryTabs } from '../components/CategoryTabs';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { PageTitle } from '../components/PageTitle';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { FEATURED_LIMIT, MAX_KEYWORD_LENGTH, PRODUCTS_PER_PAGE, ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useDebounced } from '../hooks/useDebounced';
import { useProducts } from '../hooks/useProducts';
import { pageFrom } from '../utils/catalog';

function searchRoute(query: string, page = 0): string {
  const params = new URLSearchParams({ ...(query && { q: query }), ...(page > 0 && { page: String(page + 1) }) }).toString();
  return params ? `${ROUTES.SEARCH}?${params}` : ROUTES.SEARCH;
}

export function SearchPage() {
  const { data, route, navigate, replaceRoute } = useApp();
  // Aranan kelime ve sayfa adreste tutulur: üründen geri dönünce arama kaybolmaz.
  const params = new URLSearchParams(route.split('?')[1] ?? '');
  const query = (params.get('q') ?? '').slice(0, MAX_KEYWORD_LENGTH);
  const typed = query.trim();
  const keyword = useDebounced(typed);
  // Henüz bir şey aranmadıysa öne çıkan ürünler önerilir.
  const { page: result, loading, error } = useProducts(keyword ? { keyword, page: pageFrom(params), size: PRODUCTS_PER_PAGE } : { featured: true, size: FEATURED_LIMIT });
  if (!data) return null;
  const copy = data.content.search;
  const waiting = loading || keyword !== typed;

  return (
    <main className="search-page">
      <DocumentTitle title={typed ? `“${typed}”` : copy.title} />
      <h1 className="visually-hidden">{copy.title}</h1>
      <div className="search-field"><Icon name="search" size={20} /><input type="search" autoFocus maxLength={MAX_KEYWORD_LENGTH} value={query} onChange={(event) => replaceRoute(searchRoute(event.target.value))} aria-label={copy.placeholder} placeholder={copy.placeholder} /></div>
      {!typed && <CategoryTabs />}
      {waiting ? <ProductGridSkeleton />
        : error || !result ? <p className="page-error" role="alert">{error}</p>
        : !typed ? result.content.length > 0 && <section><div className="section-heading"><h2>{data.content.home.collectionTitle}</h2></div><ProductGrid products={result.content} /></section>
        : result.totalElements ? (
          <section>
            <PageTitle title={`“${typed}”`} subtitle={`${result.totalElements} ${copy.resultSuffix}`} />
            <ProductGrid products={result.content} />
            <Pagination page={result.page} totalPages={result.totalPages} onOpen={(page) => navigate(searchRoute(query, page))} />
          </section>
        )
        : <EmptyState title={copy.noResult} text={copy.noResultHint} actionLabel={data.content.products.showAll} onAction={() => navigate(ROUTES.PRODUCTS)} />}
    </main>
  );
}
