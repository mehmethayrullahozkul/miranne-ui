import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { OrderCard } from '../components/OrderCard';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { ListSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Order } from '../models';

export function OrdersPage() {
  const { services } = useRuntime();
  const { user, navigate } = useApp();
  const [items, setItems] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user) return;
    void services.orders.list(0, 100).then((page) => setItems(page.content)).catch((e) => setError(e instanceof Error ? e.message : 'Siparişler yüklenemedi.'));
  }, [services, user]);

  if (!user) return <AccountGate title="Siparişlerim" text="Üye olmadan verdiğiniz siparişlere Sipariş takibi sayfasından ulaşabilirsiniz." onLogin={() => navigate(ROUTES.LOGIN)} />;
  return (
    <main className="account-page">
      <PageTitle title="Siparişlerim" subtitle={items ? `${items.length} sipariş` : undefined} />
      {error ? <p className="page-error" role="alert">{error}</p>
        : !items ? <ListSkeleton label="Siparişler yükleniyor" />
        : items.length ? <section className="order-list">{items.map((order) => <OrderCard key={order.id} order={order} />)}</section>
        : <EmptyState title="Henüz siparişiniz yok" text="Verdiğiniz siparişlerin durumunu buradan izleyebilirsiniz." actionLabel="Ürünlere bak" onAction={() => navigate(ROUTES.PRODUCTS)} />}
    </main>
  );
}
