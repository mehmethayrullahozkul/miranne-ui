import { PRODUCTS_PER_PAGE, ROUTES } from '../constants/app';
import type { Category } from '../models';
import type { ProductQuery } from '../services/contracts';
import { categoryRoute } from './categories';
import { queryOf } from './routes';

export const SORT_KEYS = ['recommended', 'newest', 'price-asc', 'price-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];
const SORT_PARAMS: Record<SortKey, ProductQuery['sort']> = { recommended: 'RECOMMENDED', newest: 'NEWEST', 'price-asc': 'PRICE_ASC', 'price-desc': 'PRICE_DESC' };

export interface CatalogFilters {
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
  const query = queryOf(route);
  const sort = query.get('sort') as SortKey;
  return {
    sort: SORT_KEYS.includes(sort) ? sort : 'recommended',
    minPrice: priceDigits(query.get('min')),
    maxPrice: priceDigits(query.get('max')),
    inStock: query.get('stock') === '1',
    onSale: query.get('sale') === '1',
    page: pageFrom(query),
  };
}

function filtersQuery(filters: Partial<CatalogFilters>): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.sort && filters.sort !== 'recommended') query.set('sort', filters.sort);
  if (filters.minPrice) query.set('min', filters.minPrice);
  if (filters.maxPrice) query.set('max', filters.maxPrice);
  if (filters.inStock) query.set('stock', '1');
  if (filters.onSale) query.set('sale', '1');
  if (filters.page) query.set('page', String(filters.page + 1));
  return query;
}

/** Kategori adresin yolunda, süzgeçler sorgusunda durur; kategori verilmezse tüm ürünler listelenir. */
export function filtersRoute(filters: Partial<CatalogFilters>, category?: Category): string {
  const query = filtersQuery(filters);
  const path = category ? categoryRoute(category) : ROUTES.PRODUCTS;
  return query.size ? `${path}?${query}` : path;
}

export function searchRoute(keyword: string, filters: Partial<CatalogFilters>): string {
  const query = new URLSearchParams([...(keyword ? [['q', keyword]] : []), ...filtersQuery(filters)]);
  return query.size ? `${ROUTES.SEARCH}?${query}` : ROUTES.SEARCH;
}

/** Panelde açık olan filtre sayısı; fiyat aralığı tek filtre sayılır. */
export function activeFilterCount({ minPrice, maxPrice, inStock, onSale }: CatalogFilters): number {
  return Number(Boolean(minPrice || maxPrice)) + Number(inStock) + Number(onSale);
}

/** Süzgeçleri backend'in beklediği sorguya çevirir. */
export function productQuery({ sort, minPrice, maxPrice, inStock, onSale, page }: CatalogFilters, category?: Category): ProductQuery {
  return {
    categoryId: category?.id,
    minPrice, maxPrice, inStock, onSale, page,
    sort: SORT_PARAMS[sort],
    size: PRODUCTS_PER_PAGE,
  };
}
