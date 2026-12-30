import { useRuntime } from '../../context/RuntimeContext';
import { formatCurrency } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { adminHref } from './adminRoute';
import { AdminHeader, Loaded, Panel } from './adminUi';
import { OrdersTable } from './OrdersSection';

const PREVIEW_SIZE = 5;

/** Günün işleri ipe dizilir: her boncuk bekleyen iş sayısıdır ve o işin listesini açar. */
export function DashboardSection() {
  const { services } = useRuntime();
  const state = useLoad(async () => {
    const orders = (status: string, size: number) => services.admin.searchOrders({ status, size });
    const [stats, pending, approved, preparing, refunds, reviews] = await Promise.all([
      services.admin.getDashboard(), orders('PENDING_APPROVAL', PREVIEW_SIZE), orders('APPROVED', 1), orders('PREPARING', 1), orders('REFUND_REQUESTED', 1),
      services.admin.searchReviews({ status: 'PENDING', size: 1 }),
    ]);
    return { stats, pending, approved: approved.totalElements, preparing: preparing.totalElements, refunds: refunds.totalElements, reviews: reviews.totalElements };
  }, [services]);

  return (
    <>
      <AdminHeader title="Genel bakış" />
      <Loaded {...state}>
        {({ stats, pending, approved, preparing, refunds, reviews }) => {
          const ordersIn = (durum: string) => adminHref('orders', undefined, { durum });
          const work = [
            { count: pending.totalElements, label: 'ödeme onayı bekliyor', href: ordersIn('PENDING_APPROVAL') },
            { count: approved, label: 'hazırlanmayı bekliyor', href: ordersIn('APPROVED') },
            { count: preparing, label: 'kargolanmayı bekliyor', href: ordersIn('PREPARING') },
            { count: refunds, label: 'iade talebi', href: ordersIn('REFUND_REQUESTED') },
            { count: reviews, label: 'yorum onay bekliyor', href: adminHref('reviews') },
          ];
          return (
            <>
              <nav className="work-string" aria-label="Bekleyen işler">
                {work.map((item) => (
                  <a key={item.label} href={item.href} className={item.count ? '' : 'done'}>
                    <span className="work-bead">{item.count}</span><span>{item.label}</span>
                  </a>
                ))}
              </nav>
              <div className="admin-columns">
                <div className="admin-stack">
                  <Panel title="Onay bekleyen siparişler" action={pending.totalElements > PREVIEW_SIZE && <a href={ordersIn('PENDING_APPROVAL')}>Tümünü göster</a>}>
                    {pending.content.length ? <OrdersTable orders={pending.content} /> : <p className="admin-note">Onay bekleyen sipariş yok.</p>}
                  </Panel>
                </div>
                <div className="admin-stack">
                  <Panel title="Ciro">
                    <dl className="admin-totals">
                      <div><dt>Bugün</dt><dd>{formatCurrency(stats.todayRevenue.amount)}</dd></div>
                      <div><dt>Bu hafta</dt><dd>{formatCurrency(stats.weekRevenue.amount)}</dd></div>
                      <div><dt>Bu ay</dt><dd>{formatCurrency(stats.monthRevenue.amount)}</dd></div>
                    </dl>
                    <p className="admin-note">Ödemesi onaylanan siparişler, verildikleri güne göre. İptal ve tamamlanan iadeler düşülür.</p>
                  </Panel>
                  <Panel title="Stoğu azalan ölçüler">
                    {stats.lowStockAlerts.length
                      ? <ul className="admin-lines">{stats.lowStockAlerts.map((item) => <li key={`${item.productId}/${item.sizeName}`}><span><a href={adminHref('products', item.productId)}>{item.productName}</a><small>{item.sizeName}</small></span><b>{item.quantity ? `${item.quantity} adet` : 'Tükendi'}</b></li>)}</ul>
                      : <p className="admin-note">Satıştaki ürünlerin bütün ölçülerinde stok yeterli.</p>}
                  </Panel>
                </div>
              </div>
            </>
          );
        }}
      </Loaded>
    </>
  );
}
