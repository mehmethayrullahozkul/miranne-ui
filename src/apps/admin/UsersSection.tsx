import { Badge } from '../../components/Badge';
import { useRuntime } from '../../context/RuntimeContext';
import type { User } from '../../models';
import { formatLongDate } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { pageOf, type AdminRoute } from './adminRoute';
import { AdminHeader, FilterSelect, Loaded, PagedList, SearchBox } from './adminUi';

const ROLES: Array<[string, string]> = [['', 'Herkes'], ['CUSTOMER', 'Müşteriler'], ['ADMIN', 'Yöneticiler']];

export function UsersSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const keyword = route.params.get('ara') ?? ''; const role = (route.params.get('rol') || undefined) as User['role'] | undefined; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchUsers({ keyword, role, page }), [keyword, page, role, services]);
  return (
    <>
      <AdminHeader title="Müşteriler" note={state.data && `${state.data.totalElements} kayıtlı hesap. Misafir siparişleri burada görünmez.`} />
      <div className="admin-toolbar">
        <SearchBox route={route} label="Ad, e-posta veya telefon" />
        <FilterSelect route={route} name="rol" label="Hesap türü" options={ROLES} />
      </div>
      <Loaded {...state}>
        {(result) => (
          <PagedList route={route} result={result} empty="Henüz kayıtlı hesap yok">
            <table className="admin-table">
              <thead><tr><th>Ad soyad</th><th>E-posta</th><th>Telefon</th><th>Kayıt tarihi</th></tr></thead>
              <tbody>
                {result.content.map((user) => (
                  <tr key={user.id}>
                    <td><b>{user.firstName} {user.lastName}</b>{user.role === 'ADMIN' && <Badge tone="primary">Yönetici</Badge>}{!user.enabled && <Badge>Kapalı</Badge>}</td>
                    <td data-label="E-posta"><a href={`mailto:${user.email}`}>{user.email}</a></td>
                    <td data-label="Telefon" className={user.phone ? '' : 'blank'}>{user.phone && <a href={`tel:${user.phone}`}>{user.phone}</a>}</td>
                    <td data-label="Kayıt tarihi">{user.createdAt && formatLongDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PagedList>
        )}
      </Loaded>
    </>
  );
}
