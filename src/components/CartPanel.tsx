import { useEffect, useRef } from 'react';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { cartItemKey } from '../utils/cart';
import { focusPage } from '../utils/pageFocus';
import { pathOf } from '../utils/routes';
import { shippingCost } from '../utils/shipping';
import { CartItem } from './CartItem';
import { FreeShippingNote } from './FreeShippingNote';
import { OrderTotals } from './OrderTotals';
import { PrimaryLink } from './PrimaryButton';

/** Sepeti zaten gösteren sayfalar. */
const PAGES_WITH_CART: string[] = [ROUTES.CART, ROUTES.CHECKOUT];

/** Geniş ekranda sayfanın sağında hep açık duran sepet; sepet boşken yer kaplamaz. Dar ekranda cart.css gizler. */
export function CartPanel() {
  const { data, route, cartItems, cartCount, cartTotal } = useApp();
  const heading = useRef<HTMLHeadingElement>(null);
  const shownItems = useRef(cartItems.length);
  const hidden = PAGES_WITH_CART.includes(pathOf(route));
  // Kaldırılan ürünle birlikte odaklı düğmesi de gider; odak panelin başlığına, panel kapandıysa sayfaya geçer.
  useEffect(() => {
    if (!hidden && cartItems.length < shownItems.current && document.activeElement === document.body) {
      if (heading.current) heading.current.focus({ preventScroll: true }); else focusPage();
    }
    shownItems.current = cartItems.length;
  }, [cartItems.length, hidden]);
  if (!data || hidden || !cartItems.length) return null;
  const copy = data.content.cart;
  const shipping = shippingCost(data.shipping, cartTotal);
  return (
    <aside className="cart-panel" aria-label={copy.title}>
      <div className="cart-panel-heading"><h2 ref={heading} tabIndex={-1}>{copy.title}</h2><span>{cartCount} {data.content.products.resultSuffix}</span></div>
      <FreeShippingNote />
      <div className="cart-panel-items">{cartItems.map((item) => <CartItem key={cartItemKey(item)} item={item} />)}</div>
      <div className="cart-panel-footer">
        <OrderTotals subtotal={cartTotal} shippingCost={shipping} total={cartTotal + shipping} />
        <PrimaryLink to={ROUTES.CHECKOUT}>{copy.checkout}</PrimaryLink>
        <PrimaryLink variant="secondary" to={ROUTES.CART}>{data.content.products.goToCart}</PrimaryLink>
      </div>
    </aside>
  );
}
