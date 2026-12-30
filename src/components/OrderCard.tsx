import { ORDER_STATUS, orderStatusLabel } from '../constants/app';
import type { Order } from '../models';
import { formatCurrency, formatLongDate } from '../utils/formatters';
import { BankTransferCard } from './BankTransferCard';
import { OrderProgress } from './OrderProgress';
import { OrderTotals } from './OrderTotals';
import { orderSteps } from '../utils/orderSteps';

/** Sipariş kapanırken yazılan notlar kısa kartta da görünür; ayrıntılı görünümde adımların altında zaten yazar. */
const NOTE_LABELS: Record<string, string> = { CANCELLED: 'İptal nedeni', REFUND_REQUESTED: 'İade talebi notu', REFUNDED: 'İade notu' };

/** `detailed` adımları tarih ve notlarıyla alt alta gösterir (sipariş takibi). */
export function OrderCard({ order, detailed = false }: { order: Order; detailed?: boolean }) {
  return (
    <article className="order-card">
      <header>
        <h2>{orderStatusLabel(order.status)}</h2>
        <p>{order.orderNumber}<br />{formatLongDate(order.createdAt)}</p>
      </header>
      <OrderProgress order={order} detailed={detailed} />
      {!detailed && orderSteps(order).map(({ status, note }) => note && NOTE_LABELS[status] && <p key={status} className="order-note"><b>{NOTE_LABELS[status]}:</b> {note}</p>)}
      {order.cargoTrackingLink && <a href={order.cargoTrackingLink} target="_blank" rel="noreferrer">{order.cargoCompany ?? 'Kargo'} ile gönderiyi takip et</a>}
      {order.status === ORDER_STATUS.PENDING_APPROVAL && <BankTransferCard orderNumber={order.orderNumber} amount={order.totalAmount.amount} dueDate={order.paymentDueDate} />}
      <ul>{order.items.map((item) => <li key={`${item.productId}/${item.sizeOptionId}`}><span>{item.productName}, {item.sizeName} × {item.quantity}</span><b>{formatCurrency(item.subtotal.amount)}</b></li>)}</ul>
      <OrderTotals subtotal={order.subtotal.amount} discount={order.discountAmount.amount} couponCode={order.couponCode} shippingCost={order.shippingCost.amount} total={order.totalAmount.amount} />
    </article>
  );
}
