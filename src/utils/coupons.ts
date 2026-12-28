import type { CartItem, Category, Coupon, CouponCondition, CustomerCoupon } from '../models';
import { distinctProductCount } from './cart';
import { formatCurrency } from './formatters';

export const couponDiscount = ({ discountType, discountValue }: Pick<Coupon, 'discountType' | 'discountValue'>): string => (discountType === 'PERCENTAGE' ? `%${discountValue.toLocaleString('tr-TR')}` : formatCurrency(discountValue));

export interface CouponText {
  label: string;
  /** Sepet koşulu sağlamıyorsa müşterinin ne yapması gerektiği. */
  missing?: string;
}

/** Koşulun metni ve sepetteki eksiği. Müşteriye söylenecek bir şeyi olmayan koşul boş döner. */
function conditionText(condition: CouponCondition, cartItems: CartItem[], categories: Category[]): CouponText | undefined {
  switch (condition.type) {
    case 'MIN_ORDER_AMOUNT': {
      const minAmount = Number(condition.minAmount);
      const total = cartItems.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
      return { label: `En az ${formatCurrency(minAmount)} tutarında alışverişte geçerli`, missing: total < minAmount ? `${formatCurrency(minAmount - total)} tutarında ürün daha ekleyin` : undefined };
    }
    case 'MIN_PRODUCT_COUNT': {
      const missingCount = Number(condition.minProductCount) - distinctProductCount(cartItems);
      return { label: `Sepette en az ${condition.minProductCount} farklı ürün olmalı`, missing: missingCount > 0 ? `${missingCount} farklı ürün daha ekleyin` : undefined };
    }
    case 'CATEGORY_SPECIFIC': {
      const ids = condition.categoryIds as string[];
      const names = categoryNames(ids, categories);
      const met = cartItems.some(({ product }) => ids.includes(product.categoryId));
      return { label: `Sepette ${names} ürün olmalı`, missing: met ? undefined : `Sepete ${names} bir ürün ekleyin` };
    }
    case 'FIRST_ORDER_ONLY': return { label: 'Yalnızca ilk siparişinizde geçerli' };
    default: return undefined;
  }
}

/** Ana kategori seçiliyse onun alt kategorileri ayrıca sayılmaz. */
function categoryNames(ids: string[], categories: Category[]): string {
  const names = categories.filter((item) => ids.includes(item.id) && !ids.includes(item.parentId ?? '')).map((item) => item.label);
  if (!names.length) return 'kuponun geçerli olduğu kategorilerden';
  return `${new Intl.ListFormat('tr-TR', { type: 'disjunction' }).format(names)} kategorisinden`;
}

export const couponTexts = (coupon: CustomerCoupon, cartItems: CartItem[], categories: Category[]): CouponText[] => coupon.conditions.flatMap((condition) => conditionText(condition, cartItems, categories) ?? []);
