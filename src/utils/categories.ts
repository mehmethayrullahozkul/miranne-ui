import { CATEGORY_PREFIX, ROUTES } from '../constants/app';
import type { Category } from '../models';

/** "Tüm ürünler" de menüde bir kategori gibi durur ama kendi adresi vardır. */
export const ALL_PRODUCTS_ID = 'all';

export const categoryRoute = ({ id, slug }: Category): string => (id === ALL_PRODUCTS_ID ? ROUTES.PRODUCTS : `${CATEGORY_PREFIX}${slug}`);

/** Ürünün kategorisine giden yol: ana kategori ve varsa alt kategori. Mağazada gizli olan kategori yolda yer almaz. */
export function categoryPathOf(categoryId: string, categories: Category[]): Category[] {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return [];
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? [parent, category] : [category];
}
