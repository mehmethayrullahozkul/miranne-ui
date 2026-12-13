import { useEffect, useMemo } from 'react';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { CategoryTabs } from '../components/CategoryTabs';
import { EmptyState } from '../components/EmptyState';
import { PageTitle } from '../components/PageTitle';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useDebounced } from '../hooks/useDebounced';
import { useProducts } from '../hooks/useProducts';
import { activeFilterCount, filtersRoute, productQuery, readFilters, type CatalogFilters } from '../utils/catalog';

/** Filtreler ve sayfa adreste tutulur: geri dönünce ve bağlantı paylaşılınca korunur. */
export function ProductsPage() {
  const { data, route, navigate, replaceRoute } = useApp();
  const filters = useMemo(() => readFilters(route), [route]);
  const minPrice = useDebounced(filters.minPrice);
  const maxPrice = useDebounced(filters.maxPrice);
  const { page: result, loading, error } = useProducts(productQuery({ ...filters, minPrice, maxPrice }));

  // Ürün sayısı azaldıysa eski bir bağlantıdaki sayfa artık olmayabilir; son sayfa açılır.
  const settled = !loading && minPrice === filters.minPrice && maxPrice === filters.maxPrice;
  const lastPage = result && settled ? Math.max(0, result.totalPages - 1) : undefined;
  useEffect(() => {
    if (lastPage !== undefined && filters.page > lastPage) replaceRoute(filtersRoute({ ...filters, page: lastPage }));
  }, [filters, lastPage, replaceRoute]);

  if (!data) return null;
  const copy = data.content.products;
  const { category, subcategory, sort } = filters;
  const title = category === 'all' ? copy.title : data.categories.find((item) => item.id === category)?.label ?? copy.title;
  const subcategories = data.subcategories.filter((item) => item.parentId === category);
  const filtered = activeFilterCount(filters) > 0 || Boolean(subcategory);
  const change = (changes: Partial<CatalogFilters>) => replaceRoute(filtersRoute({ ...filters, page: 0, ...changes }));
  const clear = () => replaceRoute(filtersRoute({ category, subcategory, sort }));
  const products = () => {
    if (error) return <p className="page-error" role="alert">{error}</p>;
    if (!result) return <ProductGridSkeleton count={8} />;
    if (result.totalElements) {
      return (
        <div className="product-results" aria-busy={loading}>
          <ProductGrid products={result.content} />
          <Pagination page={result.page} totalPages={result.totalPages} onOpen={(page) => navigate(filtersRoute({ ...filters, page }))} />
        </div>
      );
    }
    return filtered
      ? <EmptyState title={copy.noMatch} text={copy.noMatchHint} actionLabel={copy.clearFilters} onAction={() => replaceRoute(filtersRoute({ category, sort }))} />
      : <EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={copy.showAll} onAction={() => navigate(ROUTES.PRODUCTS)} />;
  };

  return (
    <main className="page-with-padding">
      <PageTitle title={title} subtitle={result && `${result.totalElements} ${copy.resultSuffix}`} />
      <CategoryTabs />
      {subcategories.length > 1 && (
        <div className="subcategories" role="group" aria-label={copy.subcategories}>
          {[{ id: '', label: copy.allOfCategory }, ...subcategories].map((item) => (
            <button key={item.id} aria-pressed={subcategory === item.id} onClick={() => change({ subcategory: item.id })}>{item.label}</button>
          ))}
        </div>
      )}
      {(filtered || result?.totalElements !== 0) && <CatalogToolbar key={category} filters={filters} onChange={change} onClear={clear} />}
      {products()}
    </main>
  );
}
