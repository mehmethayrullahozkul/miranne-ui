import { useEffect, useRef } from 'react';
import { CartItem } from '../components/CartItem';
import { CouponField } from '../components/CouponField';
import { EmptyState } from '../components/EmptyState';
import { OrderTotals } from '../components/OrderTotals';
import { PageTitle } from '../components/PageTitle';
import { PrimaryLink } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useCoupon } from '../hooks/useCoupon';
import { cartItemKey } from '../utils/cart';
import { formatCurrency } from '../utils/formatters';
import { focusPage } from '../utils/pageFocus';
import { freeShippingGap, shippingCost, shippingText } from '../utils/shipping';

export function CartPage() {
  const { data, cartItems, cartCount, cartTotal } = useApp();
  const coupon = useCoupon();
  const shownItems = useRef(cartItems.length);
  // Kaldırılan ürünle birlikte odaklı düğmesi de gider; klavye kullanıcısı sayfanın başına düşmesin diye odak başlığa geçer.
  useEffect(() => {
    if (cartItems.length < shownItems.current && document.activeElement === document.body) focusPage();
    shownItems.current = cartItems.length;
  }, [cartItems.length]);
  if (!data) return null;
  const copy = data.content.cart;
  if (!cartItems.length) return <main className="page-with-padding"><PageTitle title={copy.title} /><EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={copy.startShopping} actionRoute={ROUTES.PRODUCTS} /></main>;
  const discount = coupon.applied?.discount ?? 0;
  const shipping = shippingCost(data.shipping, cartTotal);
  const freeShippingIn = freeShippingGap(data.shipping, cartTotal);
  const total = cartTotal - discount + shipping;
  return (
    <main className="cart-page">
      <PageTitle title={copy.title} subtitle={`${cartCount} ${data.content.products.resultSuffix}`} />
      {freeShippingIn !== null && (freeShippingIn > 0
        ? <p className="free-shipping">{copy.freeShippingIn} {formatCurrency(freeShippingIn)} {copy.freeShippingLeft}</p>
        : <p className="free-shipping reached">{copy.freeShippingReached}</p>)}
      <div className="cart-layout">
        <section className="cart-list">{cartItems.map((item) => <CartItem key={cartItemKey(item)} item={item} />)}</section>
        <aside className="cart-summary">
          <h2>{data.content.checkout.summaryTitle}</h2>
          <p className="shipping-note">{shippingText(data.shipping)}</p>
          <CouponField coupon={coupon} />
          <OrderTotals subtotal={cartTotal} discount={discount} couponCode={coupon.applied?.code} shippingCost={shipping} total={total} />
          <div className="cart-checkout">
            <strong>{formatCurrency(total)}</strong>
            <PrimaryLink to={ROUTES.CHECKOUT}>{copy.checkout}</PrimaryLink>
          </div>
          <PrimaryLink variant="secondary" to={ROUTES.PRODUCTS}>{copy.continue}</PrimaryLink>
        </aside>
      </div>
    </main>
  );
}
