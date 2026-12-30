import type { ReactNode } from 'react';
import type { CouponState } from '../hooks/useCoupon';
import { useApp } from '../hooks/useApp';
import { cartItemKey, payableTotal } from '../utils/cart';
import { formatCurrency } from '../utils/formatters';
import { PHOTO_FRAMES } from '../utils/photoFrames';
import { shippingCost } from '../utils/shipping';
import { CouponField } from './CouponField';
import { OrderTotals } from './OrderTotals';
import { Photo } from './Photo';
import { PrimaryButton } from './PrimaryButton';

export const CHECKOUT_ERROR_ID = 'checkout-error';

/** `children`: sipariş düğmesinin üstünde duran onaylar. `onLogin`: hata ancak giriş yapılarak çözülüyorsa verilir; hatanın altında giriş düğmesi gösterilir. */
interface CheckoutSummaryProps { coupon: CouponState; error: string; submitting: boolean; disabled: boolean; onLogin?: () => void; children: ReactNode }

export function CheckoutSummary({ coupon, error, submitting, disabled, onLogin, children }: CheckoutSummaryProps) {
  const { data, cartItems, cartTotal } = useApp();
  if (!data) return null;
  const { checkout: copy, cart } = data.content;
  const discount = coupon.applied?.discount ?? 0;
  const shipping = shippingCost(data.shipping, cartTotal);
  return (
    <aside className="checkout-summary">
      <h2>{copy.summaryTitle}</h2>
      <ul className="checkout-items">
        {cartItems.map(({ product, size, quantity }) => (
          <li key={cartItemKey({ product, size })}>
            <Photo image={product.image} frame={PHOTO_FRAMES.checkoutItem} alt="" />
            <span>{product.name}<small>{cart.size}: {size.name}, {quantity} {cart.quantity}</small></span>
            <b>{formatCurrency(product.price * quantity)}</b>
          </li>
        ))}
      </ul>
      <CouponField coupon={coupon} />
      <OrderTotals subtotal={cartTotal} discount={discount} couponCode={coupon.applied?.code} shippingCost={shipping} total={payableTotal(cartTotal, discount, shipping)} />
      <p className="checkout-payment-note">{copy.paymentNote}</p>
      {children}
      {error && <p className="page-error" role="alert" id={CHECKOUT_ERROR_ID} tabIndex={-1}>{error}</p>}
      {onLogin && <PrimaryButton type="button" variant="secondary" onClick={onLogin}>{copy.loginAction}</PrimaryButton>}
      <PrimaryButton disabled={disabled}>{submitting ? copy.creatingOrder : copy.createOrder}</PrimaryButton>
    </aside>
  );
}
