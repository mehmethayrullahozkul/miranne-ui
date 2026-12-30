import type { CartItem } from '../models';

/** Aynı ürünün her ölçüsü sepette ayrı satırdır. */
export const cartItemKey = ({ product, size }: Pick<CartItem, 'product' | 'size'>): string => `${product.id}/${size.sizeOptionId}`;

/** Ödenecek tutar. Backend aynı tutarı hesaplamazsa siparişi kabul etmez; bu yüzden kuruşa yuvarlanır. */
export const payableTotal = (productsTotal: number, discount: number, shipping: number): number => Math.round((productsTotal - discount + shipping) * 100) / 100;

/** Kupon koşulu farklı ürün sayısına bakar; bir ürünün iki ölçüsü tek ürün sayılır. */
export const distinctProductCount = (items: CartItem[]): number => new Set(items.map((item) => item.product.id)).size;
