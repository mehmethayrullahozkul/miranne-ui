import { PRODUCTS_PER_PAGE, ROUTES } from '../constants/app';
import type { ProductQuery } from '../services/contracts';

export const SORT_KEYS = ['recommended', 'newest', 'price-asc', 'price-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];
const SORT_PARAMS: Record<SortKey, ProductQuery['sort']> = { recommended: 'RECOMMENDED', newest: 'NEWEST', 'price-asc': 'PRICE_ASC', 'price-desc': 'PRICE_DESC' };

export interface CatalogFilters {
  category: string;
  subcategory: string;
  sort: SortKey;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  onSale: boolean;
  /** 0'dan başlar; adreste 1'den başlayarak yazılır. */
  page: number;
}

/** Yalnızca rakamlar; boş metin "sınır yok" demektir. */
export const priceDigits = (value: string | null): string => (value ?? '').replace(/\D/g, '').slice(0, 7);

export const pageFrom = (query: URLSearchParams): number => Math.max(0, Math.floor(Number(query.get('page') ?? 1)) - 1 || 0);

export function readFilters(route: string): CatalogFilters {
  const query = new URLSearchParams(route.split('?')[1] ?? '');
  const sort = query.get('sort') as SortKey;
  return {
    category: query.get('category') || 'all',
    subcategory: query.get('sub') ?? '',
    sort: SORT_KEYS.includes(sort) ? sort : 'recommended',
    minPrice: priceDigits(query.get('min')),
    maxPrice: priceDigits(query.get('max')),
    inStock: query.get('stock') === '1',
    onSale: query.get('sale') === '1',
    page: pageFrom(query),
  };
}

export function filtersRoute(filters: Partial<CatalogFilters>): string {
  const query = new URLSearchParams();
  if (filters.category) query.set('category', filters.category);
  if (filters.subcategory) query.set('sub', filters.subcategory);
  if (filters.sort && filters.sort !== 'recommended') query.set('sort', filters.sort);
  if (filters.minPrice) query.set('min', filters.minPrice);
  if (filters.maxPrice) query.set('max', filters.maxPrice);
  if (filters.inStock) query.set('stock', '1');
  if (filters.onSale) query.set('sale', '1');
  if (filters.page) query.set('page', String(filters.page + 1));
  const result = query.toString();
  return result ? `${ROUTES.PRODUCTS}?${result}` : ROUTES.PRODUCTS;
}

/** Panelde açık olan filtre sayısı; fiyat aralığı tek filtre sayılır. */
export function activeFilterCount({ minPrice, maxPrice, inStock, onSale }: CatalogFilters): number {
  return Number(Boolean(minPrice || maxPrice)) + Number(inStock) + Number(onSale);
}

/** Süzgeçleri backend'in beklediği sorguya çevirir. */
export function productQuery({ category, subcategory, sort, minPrice, maxPrice, inStock, onSale, page }: CatalogFilters): ProductQuery {
  return {
    categoryId: subcategory || (category === 'all' ? undefined : category),
    minPrice, maxPrice, inStock, onSale, page,
    sort: SORT_PARAMS[sort],
    size: PRODUCTS_PER_PAGE,
  };
}
