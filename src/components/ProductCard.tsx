import { PRODUCT_DETAIL_PREFIX } from '../constants/app';
import type { Product } from '../models';
import { formatCurrency } from '../utils/formatters';
import { PHOTO_FRAMES } from '../utils/photoFrames';
import { isSellable } from '../utils/stock';
import { ProductBadges } from './Badge';
import { FavoriteButton } from './FavoriteButton';
import { Link } from './Link';
import { Photo } from './Photo';

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  return (
    <article className={isSellable(product) ? 'product-card' : 'product-card unavailable'}>
      <Link className="product-card-link" to={`${PRODUCT_DETAIL_PREFIX}${product.slug}`}>
        <span className="product-image-wrap"><Photo image={product.image} frame={PHOTO_FRAMES.card} alt="" loading={eager ? undefined : 'lazy'} /><ProductBadges product={product} className="product-badges" /></span>
        <span className="product-card-name">{product.name}</span>
        <span className="product-price-row">
          <strong>{formatCurrency(product.price)}</strong>
          {product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}
        </span>
      </Link>
      <FavoriteButton product={product} />
    </article>
  );
}
