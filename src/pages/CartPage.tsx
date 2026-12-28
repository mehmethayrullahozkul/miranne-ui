import { CartItem } from '../components/CartItem';
import { CouponField } from '../components/CouponField';
import { EmptyState } from '../components/EmptyState';
import { OrderTotals } from '../components/OrderTotals';
import { PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useCoupon } from '../hooks/useCoupon';
import { cartItemKey } from '../utils/cart';
import { formatCurrency } from '../utils/formatters';
import { shippingCost, shippingText } from '../utils/shipping';

export function CartPage() {
  const { data, cartItems, cartCount, cartTotal, navigate } = useApp();
  const coupon = useCoupon();
  if (!data) return null;
  const copy = data.content.cart;
  if (!cartItems.length) return <main className="page-with-padding"><PageTitle title={copy.title} /><EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={copy.startShopping} onAction={() => navigate(ROUTES.PRODUCTS)} /></main>;
  const discount = coupon.applied?.discount ?? 0;
  const shipping = shippingCost(data.shipping, cartTotal);
  const total = cartTotal - discount + shipping;
  return (
    <main className="cart-page">
      <PageTitle title={copy.title} subtitle={`${cartCount} ${data.content.products.resultSuffix}`} />
      <div className="cart-layout">
        <section className="cart-list">{cartItems.map((item) => <CartItem key={cartItemKey(item)} item={item} />)}</section>
        <aside className="cart-summary">
          <h2>{data.content.checkout.summaryTitle}</h2>
          <p className="shipping-note">{shippingText(data.shipping)}</p>
          <CouponField coupon={coupon} />
          <OrderTotals subtotal={cartTotal} discount={discount} couponCode={coupon.applied?.code} shippingCost={shipping} total={total} />
          <div className="cart-checkout">
            <strong>{formatCurrency(total)}</strong>
            <PrimaryButton onClick={() => navigate(ROUTES.CHECKOUT)}>{copy.checkout}</PrimaryButton>
          </div>
          <PrimaryButton variant="secondary" onClick={() => navigate(ROUTES.PRODUCTS)}>{copy.continue}</PrimaryButton>
        </aside>
      </div>
    </main>
  );
}
