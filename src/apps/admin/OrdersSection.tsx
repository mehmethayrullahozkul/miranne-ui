import { Badge } from '../../components/Badge';
import { orderStatusLabel } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import type { AdminOrder } from '../../models';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { adminHref, pageOf, type AdminRoute } from './adminRoute';
import { emailNeedsAttention, ORDER_STATUS_OPTIONS, ORDER_STATUS_TONES } from './adminRules';
import { AdminHeader, FilterSelect, Loaded, PagedList, SearchBox } from './adminUi';

export function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  return (
    <table className="admin-table">
      <thead><tr><th>Sipariş</th><th>Alıcı</th><th>Kupon</th><th className="number">Tutar</th><th>Durum</th></tr></thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td><a className="row-link" href={adminHref('orders', order.id)}>{order.orderNumber}</a><small>{formatDateTime(order.createdAt)}</small></td>
            <td data-label="Alıcı">{order.shippingAddress.fullName}<small>{order.userId ? 'Üye' : 'Misafir'}</small></td>
            <td data-label="Kupon" className={order.couponCode ? '' : 'blank'}>{order.couponCode && <><b>{order.couponCode}</b><small>-{formatCurrency(order.discountAmount.amount)}</small></>}</td>
            <td data-label="Tutar" className="number"><b>{formatCurrency(order.totalAmount.amount)}</b></td>
            <td data-label="Durum"><Badge tone={ORDER_STATUS_TONES[order.status]}>{orderStatusLabel(order.status)}</Badge>{emailNeedsAttention(order.latestEmail) && <Badge tone="sale">E-posta gitmedi</Badge>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function OrdersSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const keyword = route.params.get('ara') ?? ''; const status = route.params.get('durum') ?? ''; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchOrders({ keyword, status, page }), [keyword, page, services, status]);
  return (
    <>
      <AdminHeader title="Siparişler" note={state.data && `${state.data.totalElements} sipariş`} />
      <div className="admin-toolbar">
        <SearchBox route={route} label="Sipariş no, alıcı, e-posta veya kupon" />
        <FilterSelect route={route} name="durum" label="Sipariş durumu" options={ORDER_STATUS_OPTIONS} />
      </div>
      <Loaded {...state}>{(result) => <PagedList route={route} result={result} empty="Henüz sipariş yok"><OrdersTable orders={result.content} /></PagedList>}</Loaded>
    </>
  );
}
