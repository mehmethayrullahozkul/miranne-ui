import { PRODUCT_DETAIL_PREFIX } from '../constants/app';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { CartItem as CartItemModel } from '../models';
import { formatCurrency } from '../utils/formatters';
import { QuantityControl } from './QuantityControl';

export function CartItem({ item }: { item: CartItemModel }) {
  const { data, updateCartQuantity } = useApp();
  const showToast = useToast();
  if (!data) return null;
  const { cart } = data.content;
  const change = async (quantity: number) => {
    try { await updateCartQuantity(item, quantity); }
    catch (caught) { showToast(caught instanceof Error ? caught.message : cart.updateError, { tone: 'error' }); }
  };

  return (
    <article className="cart-item">
      <img src={item.product.imageUrl} alt="" />
      <div className="cart-item-copy"><a href={`#${PRODUCT_DETAIL_PREFIX}${item.product.slug}`}>{item.product.name}</a><span>{cart.size}: {item.size.name}</span><span>{item.product.sku}</span></div>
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
