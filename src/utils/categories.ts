import type { Category } from '../models';

/** Ürünün kategorisine giden yol: ana kategori ve varsa alt kategori. Mağazada gizli olan kategori yolda yer almaz. */
export function categoryPathOf(categoryId: string, categories: Category[]): Category[] {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return [];
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? [parent, category] : [category];
}
