import { useEffect, useMemo } from 'react';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { CategoryTabs } from '../components/CategoryTabs';
import { EmptyState } from '../components/EmptyState';
import { Link } from '../components/Link';
import { PageTitle } from '../components/PageTitle';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useDebounced } from '../hooks/useDebounced';
import { useProducts } from '../hooks/useProducts';
import type { Category } from '../models';
import { activeFilterCount, filtersRoute, productQuery, readFilters, type CatalogFilters } from '../utils/catalog';

/** Filtreler ve sayfa adreste tutulur: geri dönünce ve bağlantı paylaşılınca korunur. `category` ana ya da alt kategoridir; verilmezse tüm ürünler listelenir. */
export function ProductsPage({ category }: { category?: Category }) {
  const { data, route, selectedCategory, replaceRoute } = useApp();
  const filters = useMemo(() => readFilters(route), [route]);
  const minPrice = useDebounced(filters.minPrice);
  const maxPrice = useDebounced(filters.maxPrice);
  const { page: result, loading, error } = useProducts(productQuery({ ...filters, minPrice, maxPrice }, category));

  // Ürün sayısı azaldıysa eski bir bağlantıdaki sayfa artık olmayabilir; son sayfa açılır.
  const settled = !loading && minPrice === filters.minPrice && maxPrice === filters.maxPrice;
  const lastPage = result && settled ? Math.max(0, result.totalPages - 1) : undefined;
  useEffect(() => {
    if (lastPage !== undefined && filters.page > lastPage) replaceRoute(filtersRoute({ ...filters, page: lastPage }, category));
  }, [category, filters, lastPage, replaceRoute]);

  if (!data) return null;
  const copy = data.content.products;
  const parent = data.categories.find((item) => item.id === selectedCategory);
  const subcategories = data.subcategories.filter((item) => item.parentId === selectedCategory);
  const filtered = activeFilterCount(filters) > 0;
  const change = (changes: Partial<CatalogFilters>) => replaceRoute(filtersRoute({ ...filters, page: 0, ...changes }, category));
  const clear = () => replaceRoute(filtersRoute({ sort: filters.sort }, category));
  const products = () => {
    if (error) return <p className="page-error" role="alert">{error}</p>;
    if (!result) return <ProductGridSkeleton count={8} />;
    if (result.totalElements) {
      return (
        <div className="product-results" aria-busy={loading}>
          <ProductGrid products={result.content} aboveFold />
          <Pagination page={result.page} totalPages={result.totalPages} routeOf={(page) => filtersRoute({ ...filters, page }, category)} />
        </div>
      );
    }
    return filtered
      ? <EmptyState title={copy.noMatch} text={copy.noMatchHint} actionLabel={copy.clearFilters} onAction={clear} />
      : <EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={copy.showAll} actionRoute={ROUTES.PRODUCTS} />;
  };

  return (
    <main className="page-with-padding">
      <PageTitle title={category?.label ?? copy.title} subtitle={result && `${result.totalElements} ${copy.resultSuffix}`} />
      {category?.description && <p className="category-description">{category.description}</p>}
      <p className="visually-hidden" role="status">{loading || error || !result ? '' : `${result.totalElements} ${copy.resultSuffix}`}</p>
      <CategoryTabs />
      {parent && subcategories.length > 1 && (
        <nav className="subcategories" aria-label={copy.subcategories}>
          {[parent, ...subcategories].map((item) => (
            <Link key={item.id} aria-current={category?.id === item.id ? 'page' : undefined} to={filtersRoute({ ...filters, page: 0 }, item)}>{item === parent ? copy.allOfCategory : item.label}</Link>
          ))}
        </nav>
      )}
      {(filtered || result?.totalElements !== 0) && <CatalogToolbar key={selectedCategory} filters={filters} onChange={change} onClear={clear} />}
      {products()}
    </main>
  );
}
