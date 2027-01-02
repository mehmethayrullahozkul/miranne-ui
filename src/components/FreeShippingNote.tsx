import { useApp } from '../hooks/useApp';
import { formatCurrency } from '../utils/formatters';
import { freeShippingGap } from '../utils/shipping';

/** Ücretsiz kargoya kalan tutar; mağazada ücretsiz kargo sınırı yoksa görünmez. */
export function FreeShippingNote() {
  const { data, cartTotal } = useApp();
  const gap = data && freeShippingGap(data.shipping, cartTotal);
  if (!data || gap === null) return null;
  const copy = data.content.cart;
  return gap > 0
    ? <p className="free-shipping">{copy.freeShippingIn} {formatCurrency(gap)} {copy.freeShippingLeft}</p>
    : <p className="free-shipping reached">{copy.freeShippingReached}</p>;
}
