import { PRODUCT_DETAIL_PREFIX } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { CartItem as CartItemModel } from '../models';
import { formatCurrency } from '../utils/formatters';
import { PHOTO_FRAMES } from '../utils/photoFrames';
import { isSellable } from '../utils/stock';
import { Link } from './Link';
import { Photo } from './Photo';
import { QuantityControl } from './QuantityControl';

export function CartItem({ item }: { item: CartItemModel }) {
  const { services } = useRuntime();
  const { data, addToCart, updateCartQuantity } = useApp();
  const showToast = useToast();
  if (!data) return null;
  const { cart, products } = data.content;
  const showError = (caught: unknown) => showToast(caught instanceof Error ? caught.message : cart.updateError, { tone: 'error' });
  /** Bu arada stok azalmış olabilir; güncel stok kadarı geri eklenir. */
  const restore = async () => {
    try {
      const [product] = await services.catalog.getProductsByIds([item.product.id]);
      const size = product?.sizes.find(({ sizeOptionId }) => sizeOptionId === item.size.sizeOptionId);
      if (!product || !size || !isSellable(product) || size.stockQuantity <= 0) { showToast(`${item.product.name} ${cart.restoreSoldOut}`, { tone: 'error' }); return; }
      const quantity = Math.min(item.quantity, size.stockQuantity);
      await addToCart(product, size, quantity);
      if (quantity < item.quantity) showToast(`${item.product.name}: ${cart.restoredPartly} ${quantity} ${cart.restoredPartlyEnd}`, { tone: 'error' });
      else showToast(`${item.product.name} ${cart.restored}`);
    } catch (caught) { showError(caught); }
  };
  const change = async (quantity: number) => {
    try {
      await updateCartQuantity(item, quantity);
      if (quantity === 0) showToast(`${item.product.name} ${cart.removed}`, { actionLabel: products.undo, onAction: () => void restore() });
    }
    catch (caught) { showError(caught); }
  };

  return (
    <article className="cart-item">
      <Photo image={item.product.image} frame={PHOTO_FRAMES.cartItem} alt="" />
      <div className="cart-item-copy"><Link to={`${PRODUCT_DETAIL_PREFIX}${item.product.slug}`}>{item.product.name}</Link><span>{cart.size}: {item.size.name}</span><span>{item.product.sku}</span><button type="button" className="text-link" aria-label={`${cart.removeAction}: ${item.product.name}, ${item.size.name}`} onClick={() => void change(0)}>{cart.removeAction}</button></div>
      <div className="cart-item-footer">
        <QuantityControl removable value={item.quantity} max={item.size.stockQuantity} label={`${item.product.name}, ${item.size.name}, ${cart.quantity}`}
          decreaseLabel={item.quantity === 1 ? cart.remove : cart.decrease} increaseLabel={cart.increase} onChange={(quantity) => void change(quantity)} />
        <div className="cart-item-price">
          <strong>{formatCurrency(item.product.price * item.quantity)}</strong>
          {item.product.originalPrice && <del>{formatCurrency(item.product.originalPrice * item.quantity)}</del>}
        </div>
      </div>
    </article>
  );
}
