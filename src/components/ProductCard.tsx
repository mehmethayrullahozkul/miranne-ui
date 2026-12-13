import type { MouseEvent } from 'react';
import { PRODUCT_DETAIL_PREFIX } from '../constants/app';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { formatCurrency } from '../utils/formatters';
import { isSellable } from '../utils/stock';
import { ProductBadges } from './Badge';
import { FavoriteButton } from './FavoriteButton';

export function ProductCard({ product }: { product: Product }) {
  const { navigate } = useApp();
  const route = `${PRODUCT_DETAIL_PREFIX}${product.slug}`;
  const open = (event: MouseEvent) => {
    // Yeni sekmede açma tarayıcıya bırakılır.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate(route);
  };

  return (
    <article className={isSellable(product) ? 'product-card' : 'product-card unavailable'}>
      <a className="product-card-link" href={`#${route}`} onClick={open}>
        <span className="product-image-wrap"><img src={product.imageUrl} alt="" loading="lazy" /><ProductBadges product={product} className="product-badges" /></span>
        <span className="product-card-name">{product.name}</span>
        <span className="product-price-row">
          <strong>{formatCurrency(product.price)}</strong>
          {product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}
        </span>
      </a>
      <FavoriteButton product={product} />
    </article>
  );
}
