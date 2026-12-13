import { Badge } from '../../components/Badge';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { couponDiscount } from '../../utils/coupons';
import { formatLongDate } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { adminHref, openAdmin, pageOf, type AdminRoute } from './adminRoute';
import { couponState, couponUsage } from './adminRules';
import { AdminHeader, Loaded, PagedList, SearchBox } from './adminUi';

export function CouponsSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const keyword = route.params.get('ara') ?? ''; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchCoupons({ keyword, page }), [keyword, page, services]);
  return (
    <>
      <AdminHeader title="Kuponlar" note={state.data && `${state.data.totalElements} kupon`}>
        <PrimaryButton fullWidth={false} onClick={() => openAdmin(adminHref('coupons', 'yeni'))}>Yeni kupon</PrimaryButton>
      </AdminHeader>
      <div className="admin-toolbar"><SearchBox route={route} label="Kupon kodu veya açıklama" /></div>
      <Loaded {...state}>
        {(result) => (
          <PagedList route={route} result={result} empty="Henüz kupon yok">
            <table className="admin-table">
              <thead><tr><th>Kupon</th><th>İndirim</th><th>Kullanım</th><th>Geçerlilik</th><th>Durum</th></tr></thead>
              <tbody>
                {result.content.map((coupon) => {
                  const { label, tone } = couponState(coupon);
                  return (
                    <tr key={coupon.id}>
                      <td><a className="row-link" href={adminHref('coupons', coupon.id)}>{coupon.code}</a><small>{coupon.description}</small></td>
                      <td data-label="İndirim"><b>{couponDiscount(coupon)}</b></td>
                      <td data-label="Kullanım">{couponUsage(coupon)}</td>
                      <td data-label="Geçerlilik">{coupon.validUntil && `${formatLongDate(coupon.validUntil)} sonuna kadar`}</td>
                      <td data-label="Durum"><Badge tone={tone}>{label}</Badge>{coupon.assignmentType === 'SPECIFIC_USERS' && <small>Seçili üyelere</small>}{!coupon.visibleToCustomers && <small>Listede gizli</small>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </PagedList>
        )}
      </Loaded>
    </>
  );
}
