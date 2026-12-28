import { useApp } from '../hooks/useApp';
import { formatCurrency } from '../utils/formatters';

interface OrderTotalsProps { subtotal: number; discount?: number; couponCode?: string; shippingCost: number; total: number }

export function OrderTotals({ subtotal, discount = 0, couponCode, shippingCost, total }: OrderTotalsProps) {
  const { data } = useApp();
  if (!data) return null;
  const copy = data.content.totals;
  return (
    <dl className="order-totals">
      <div><dt>{copy.products}</dt><dd>{formatCurrency(subtotal)}</dd></div>
      {discount > 0 && <div className="order-discount"><dt>{couponCode ? `${copy.discount} (${couponCode})` : copy.discount}</dt><dd>-{formatCurrency(discount)}</dd></div>}
      <div><dt>{copy.shipping}</dt><dd>{shippingCost > 0 ? formatCurrency(shippingCost) : copy.free}</dd></div>
      <div className="order-total"><dt>{copy.total}</dt><dd>{formatCurrency(total)}</dd></div>
    </dl>
  );
}
