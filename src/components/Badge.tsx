import type { ReactNode } from 'react';
import type { Product } from '../models';

export function Badge({ tone, children }: { tone?: 'sale' | 'low' | 'primary' | 'success'; children: ReactNode }) {
  return <span className={`badge ${tone ? `badge-${tone}` : ''}`}>{children}</span>;
}

/** Üründe indirim ve stok durumunu gösterir; söylenecek bir şey yoksa hiçbir şey çizmez. */
export function ProductBadges({ product, className }: { product: Product; className: string }) {
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const low = product.stockStatus === 'LOW_STOCK' && product.stockQuantity > 0;
  const soldOut = product.stockStatus === 'OUT_OF_STOCK';
  const preOrder = product.stockStatus === 'PRE_ORDER';
  if (discount <= 0 && !low && !soldOut && !preOrder) return null;
  return (
    <span className={className}>
      {discount > 0 && <Badge tone="sale">%{discount} indirim</Badge>}
      {low && <Badge tone="low">Son {product.stockQuantity} adet</Badge>}
      {soldOut && <Badge>Tükendi</Badge>}
      {preOrder && <Badge tone="primary">Ön sipariş</Badge>}
    </span>
  );
}
