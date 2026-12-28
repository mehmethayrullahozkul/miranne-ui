import type { CartItem } from '../models';

/** Aynı ürünün her ölçüsü sepette ayrı satırdır. */
export const cartItemKey = ({ product, size }: Pick<CartItem, 'product' | 'size'>): string => `${product.id}/${size.sizeOptionId}`;

/** Kupon koşulu farklı ürün sayısına bakar; bir ürünün iki ölçüsü tek ürün sayılır. */
export const distinctProductCount = (items: CartItem[]): number => new Set(items.map((item) => item.product.id)).size;
