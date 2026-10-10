import { useEffect, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Order } from '../models';
import { ROUTES } from '../constants/app';
import { formatCurrency } from '../utils/formatters';
import { AccountGate, PageTitle } from './FavoritesPage';

export function OrdersPage() {
  const { services } = useRuntime(); const { user, navigate } = useApp(); const [items, setItems] = useState<Order[]>([]); const [error, setError] = useState('');
  useEffect(() => { if (!user) return; void services.orders.list(0, 100).then((page) => setItems(page.content)).catch((e) => setError(e instanceof Error ? e.message : 'Siparişler yüklenemedi.')); }, [services, user]);
  if (!user) return <AccountGate text="Siparişlerinizi görmek için giriş yapın." onLogin={() => navigate(ROUTES.LOGIN)} />;
  return <main className="account-page"><PageTitle title="Siparişlerim" subtitle={`${items.length} sipariş`} />{error && <p className="page-error">{error}</p>}<section className="order-list">{items.map((order) => <article key={order.id}><header><div><span>{order.orderNumber}</span><small>{new Date(order.createdAt).toLocaleDateString('tr-TR')}</small></div><b>{formatCurrency(order.totalAmount.amount)}</b></header><div className="order-status"><i />{statusLabel(order.status)} · {order.paymentStatus}</div><ul>{order.items.map((item) => <li key={item.productId}><span>{item.productName} × {item.quantity}</span><b>{formatCurrency(item.subtotal.amount)}</b></li>)}</ul>{order.cargoTrackingLink && <a href={order.cargoTrackingLink} target="_blank" rel="noreferrer">{order.cargoCompany ?? 'Kargo'} takibi</a>}</article>)}</section>{!items.length && !error && <div className="account-empty">Henüz siparişiniz bulunmuyor.</div>}</main>;
}
function statusLabel(status: string) { return ({ PENDING_PAYMENT: 'Ödeme bekliyor', PAYMENT_RECEIVED: 'Ödeme alındı', PREPARING: 'Hazırlanıyor', SHIPPED: 'Kargoya verildi', DELIVERED: 'Teslim edildi', CANCELLED: 'İptal edildi' } as Record<string, string>)[status] ?? status; }
