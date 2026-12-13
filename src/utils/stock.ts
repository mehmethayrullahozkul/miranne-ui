import type { Product, StockStatus } from '../models';

/** Backend'deki StockStatus.LOW_STOCK_THRESHOLD ile aynıdır. */
const LOW_STOCK_THRESHOLD = 5;

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  IN_STOCK: 'Stokta',
  LOW_STOCK: 'Az kaldı',
  OUT_OF_STOCK: 'Tükendi',
  PRE_ORDER: 'Ön sipariş',
};

/** Backend sepete yalnızca satışta olan ve bu durumdaki ürünleri kabul eder. */
export function isSellable({ stockStatus, active }: Product): boolean {
  return active && (stockStatus === 'IN_STOCK' || stockStatus === 'LOW_STOCK');
}

/** Miktara karşılık gelen durum. Ön sipariş miktardan türetilmez, olduğu gibi korunur. */
export function stockStatusFor(quantity: number, current?: StockStatus): StockStatus {
  if (current === 'PRE_ORDER') return current;
  if (quantity <= 0) return 'OUT_OF_STOCK';
  return quantity <= LOW_STOCK_THRESHOLD ? 'LOW_STOCK' : 'IN_STOCK';
}
