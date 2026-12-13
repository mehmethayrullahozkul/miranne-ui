import type { CouponState } from '../hooks/useCoupon';
import { useApp } from '../hooks/useApp';
import { formatCurrency } from '../utils/formatters';
import { CouponField } from './CouponField';
import { OrderTotals } from './OrderTotals';
import { PrimaryButton } from './PrimaryButton';

interface CheckoutSummaryProps { coupon: CouponState; error: string; submitting: boolean; disabled: boolean }

export function CheckoutSummary({ coupon, error, submitting, disabled }: CheckoutSummaryProps) {
  const { data, cartItems, cartTotal } = useApp();
  if (!data) return null;
  const { checkout: copy, cart } = data.content;
  const discount = coupon.applied?.discount ?? 0;
  return (
    <aside className="checkout-summary">
      <h2>{copy.summaryTitle}</h2>
      <ul className="checkout-items">
        {cartItems.map(({ product, quantity }) => (
          <li key={product.id}>
            <img src={product.imageUrl} alt="" />
            <span>{product.name}<small>{quantity} {cart.quantity}</small></span>
            <b>{formatCurrency(product.price * quantity)}</b>
          </li>
        ))}
      </ul>
      <CouponField coupon={coupon} />
      <OrderTotals subtotal={cartTotal} discount={discount} couponCode={coupon.applied?.code} total={cartTotal - discount} />
      <p className="checkout-payment-note">{copy.paymentNote}</p>
      {error && <p className="page-error" role="alert">{error}</p>}
      <PrimaryButton disabled={disabled}>{submitting ? copy.creatingOrder : copy.createOrder}</PrimaryButton>
    </aside>
  );
}
