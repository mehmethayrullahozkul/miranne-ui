import { Badge } from '../../components/Badge';
import { LEGAL_TITLES, orderStatusLabel, type LegalTextType } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import type { AuditEntry, AuditEventType } from '../../models';
import { formatDateTime } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { adminHref, pageOf, type AdminRoute } from './adminRoute';
import { AdminHeader, FilterSelect, Loaded, PagedList } from './adminUi';

const EVENT_LABELS: Record<AuditEventType, string> = {
  ACCOUNT_REGISTERED: 'Üyelik',
  ORDER_CREATED: 'Sipariş verildi',
  ORDER_STATUS_CHANGED: 'Sipariş durumu değişti',
  LEGAL_TEXT_PUBLISHED: 'Yasal metin yayımlandı',
  LOGIN_SUCCEEDED: 'Giriş yapıldı',
  LOGIN_REJECTED: 'Giriş başarısız',
  ADMIN_LOGIN_SUCCEEDED: 'Yönetici ikinci adımı geçti',
  ADMIN_LOGIN_REJECTED: 'Yönetici ikinci adımda reddedildi',
  SECOND_FACTOR_ENABLED: 'İki adımlı giriş kuruldu',
};
const REJECTION_REASONS: Record<string, string> = {
  UNKNOWN_ACCOUNT: 'Bu e-postayla hesap yok',
  WRONG_PASSWORD: 'Şifre hatalı',
  EMAIL_NOT_VERIFIED: 'Şifre doğru, e-posta doğrulanmamış',
  ACCOUNT_DISABLED: 'Hesap kapalı',
};
const EVENT_OPTIONS: Array<[string, string]> = [['', 'Tüm olaylar'], ...Object.entries(EVENT_LABELS)];

function actorLabel({ type, actorId, details }: AuditEntry): string {
  if (type === 'LOGIN_REJECTED') return 'Bilinmiyor';
  if (type === 'LOGIN_SUCCEEDED') return details.role === 'ADMIN' ? 'Yönetici' : 'Üye';
  if (!actorId) return 'Misafir';
  return type === 'ACCOUNT_REGISTERED' || type === 'ORDER_CREATED' ? 'Üye' : 'Yönetici';
}

/** Kaydın müşteriye ya da siparişe ait ayrıntıları, okunur cümleler olarak. */
function describe({ type, details }: AuditEntry): string[] {
  switch (type) {
    case 'ACCOUNT_REGISTERED': return [`${LEGAL_TITLES.PRIVACY}, sürüm ${details.privacyVersion} gösterildi`];
    case 'ORDER_CREATED': return [details.items, `Toplam ${details.totalAmount}`, `Onaylanan metinler: ${LEGAL_TITLES.PRE_INFORMATION} sürüm ${details.preInformationVersion}, ${LEGAL_TITLES.DISTANCE_SALES} sürüm ${details.distanceSalesVersion}`];
    case 'ORDER_STATUS_CHANGED': return [`${orderStatusLabel(details.fromStatus)} → ${orderStatusLabel(details.toStatus)}`];
    case 'LEGAL_TEXT_PUBLISHED': return [`${LEGAL_TITLES[details.textType as LegalTextType]}, sürüm ${details.textVersion}`];
    case 'LOGIN_SUCCEEDED': return details.role === 'ADMIN' ? ['Şifre doğru, ikinci adıma geçti'] : [];
    case 'LOGIN_REJECTED': return [REJECTION_REASONS[details.reason]];
    case 'ADMIN_LOGIN_SUCCEEDED': return [details.method === 'BACKUP_CODE' ? 'Yedek kodla' : 'Doğrulama uygulamasıyla'];
    case 'ADMIN_LOGIN_REJECTED': return ['Şifre doğru, ikinci kod hatalı'];
    default: return [];
  }
}

/** İsteğin tamamı uzun olabildiği için kapalı durur. */
function RequestDetails({ request }: Pick<AuditEntry, 'request'>) {
  if (request === null) return <small>İstek içeriği silindi</small>;
  if (!request) return null;
  return <details className="audit-request"><summary>İsteği göster</summary><pre>{JSON.stringify(JSON.parse(request), null, 2)}</pre></details>;
}

export function AuditSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const type = (route.params.get('olay') || undefined) as AuditEventType | undefined; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchAuditLog({ type, page }), [page, services, type]);
  return (
    <>
      <AdminHeader title="Denetim kayıtları" note="Önemli adımların imzalı kaydı. Sonradan değiştirilen kaydın imzası “Bozuk” görünür." />
      <div className="admin-toolbar"><FilterSelect route={route} name="olay" label="Olay türü" options={EVENT_OPTIONS} /></div>
      <Loaded {...state}>
        {(result) => (
          <PagedList route={route} result={result} empty="Henüz kayıt yok">
            <table className="admin-table">
              <thead><tr><th>Olay</th><th>Ayrıntı</th><th>Yapan</th><th>IP adresi</th><th>İmza</th></tr></thead>
              <tbody>
                {result.content.map((entry) => ({ entry, lines: describe(entry) })).map(({ entry, lines }) => (
                  <tr key={entry.sequence}>
                    <td><b>{EVENT_LABELS[entry.type]}</b><small>No {entry.sequence}, {formatDateTime(entry.occurredAt)}</small></td>
                    <td data-label="Ayrıntı" className={lines.length || entry.request !== '' ? '' : 'blank'}>
                      <div>
                        {entry.details.orderNumber && entry.subjectId && <a href={adminHref('orders', entry.subjectId)}>{entry.details.orderNumber}</a>}
                        {lines.map((line) => <small key={line}>{line}</small>)}
                        <RequestDetails request={entry.request} />
                      </div>
                    </td>
                    <td data-label="Yapan" className="short">{actorLabel(entry)}</td>
                    <td data-label="IP adresi" className="ip">{entry.clientIp ?? 'Silindi'}</td>
                    <td data-label="İmza" className="short"><Badge tone={entry.intact ? 'success' : 'sale'}>{entry.intact ? 'Geçerli' : 'Bozuk'}</Badge></td>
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
