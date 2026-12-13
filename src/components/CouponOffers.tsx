import type { CouponState } from '../hooks/useCoupon';
import { useApp } from '../hooks/useApp';
import { useCustomerCoupons } from '../hooks/useCustomerCoupons';
import { couponDiscount, couponTexts } from '../utils/coupons';

/** Kupon alanının altında müşterinin kuponları. Sepeti koşula uymayan kuponda düğme yerine eksik olan yazar. */
export function CouponOffers({ coupon }: { coupon: CouponState }) {
  const { data, cartItems } = useApp();
  const { coupons } = useCustomerCoupons();
  if (!data || !coupons?.length) return null;
  const copy = data.content.coupon;
  const categories = [...data.categories, ...data.subcategories];
  const offers = coupons
    .map((item) => ({ ...item, missing: couponTexts(item, cartItems, categories).flatMap(({ missing }) => missing ?? []) }))
    .sort((left, right) => Number(left.missing.length > 0) - Number(right.missing.length > 0));
  return (
    <section className="coupon-offers" aria-label={copy.offers}>
      <h3>{copy.offers}</h3>
      <ul>
        {offers.map(({ code, missing, ...discount }) => (
          <li key={code} className={missing.length ? 'unavailable' : undefined}>
            <span><b>{couponDiscount(discount)} {copy.discount}</b><small>{code}</small>{missing.map((text) => <small key={text} className="coupon-missing">{text}</small>)}</span>
            {!missing.length && <button type="button" className="text-link" aria-label={`${code} ${copy.applyLabel}`} disabled={coupon.checking} onClick={() => void coupon.apply(code)}>{copy.apply}</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
