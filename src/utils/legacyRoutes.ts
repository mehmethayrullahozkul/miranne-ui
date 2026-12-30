import { CATEGORY_PREFIX, LEGAL_PREFIX, PRODUCT_DETAIL_PREFIX, ROUTES } from '../constants/app';
import type { Category, Product } from '../models';
import { pathOf, queryOf, slugOf } from './routes';

const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (value: string): boolean => UUID_PATTERN.test(value);

/** Mağaza önce `/#/products` gibi adresler kullanıyordu; paylaşılmış bağlantılar ve eski e-postalar açılmaya devam etsin. */
export function legacyRouteOf({ hash, search, origin }: Location): string | null {
  if (!hash.startsWith('#/')) return null;
  const old = new URL(hash.slice(1).replace(/^\/+/, '/'), origin);
  // Eski şifre sıfırlama bağlantısında `?token=` adresin `#` öncesindeydi.
  const query = new URLSearchParams(search);
  old.searchParams.forEach((value, key) => query.set(key, value));
  const path = old.pathname
    .replace(/^\/products$/, ROUTES.PRODUCTS)
    .replace(/^\/contact$/, ROUTES.CONTACT)
    .replace(/^\/product\//, PRODUCT_DETAIL_PREFIX)
    .replace(/^\/legal\//, LEGAL_PREFIX);
  return `${path}${query.size ? `?${query}` : ''}${old.hash}`;
}

/** Eski adreslerde ürün ve kategori ID'si yazardı; belirteçleri ancak veriler yüklenince bulunur. Kayıt artık yoksa ID kalır, sayfa bulunamaz. */
export async function resolveLegacyIds(route: string, categories: Category[], loadProducts: (ids: string[]) => Promise<Product[]>): Promise<string> {
  const productId = slugOf(route, PRODUCT_DETAIL_PREFIX);
  if (productId && isUuid(productId)) {
    const [product] = await loadProducts([productId]).catch(() => []);
    return product ? `${PRODUCT_DETAIL_PREFIX}${product.slug}` : route;
  }
  const query = queryOf(route);
  const categoryId = query.get('category');
  if (pathOf(route) !== ROUTES.PRODUCTS || !categoryId) return route;
  const subcategoryId = query.get('sub');
  const category = categories.find(({ id }) => id === subcategoryId) ?? categories.find(({ id }) => id === categoryId);
  query.delete('category');
  query.delete('sub');
  const path = categoryId === 'all' ? ROUTES.PRODUCTS : `${CATEGORY_PREFIX}${category?.slug ?? categoryId}`;
  return query.size ? `${path}?${query}` : path;
}
