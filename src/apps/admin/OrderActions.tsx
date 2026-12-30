import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { FormField } from '../../components/FormField';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { AdminOrder } from '../../models';
import { formatCurrency, formatLongDate } from '../../utils/formatters';
import { errorText, useForm } from './adminHooks';
import { cargoRules, emailUndelivered } from './adminRules';
import { ConfirmDialog, Panel, type ConfirmRequest } from './adminUi';

const CARGO_COMPANIES = ['Yurtiçi Kargo', 'Aras Kargo', 'MNG Kargo', 'Sürat Kargo', 'PTT Kargo', 'Hepsijet', 'Trendyol Express'];

interface Step { label: string; done: string; confirm?: (order: AdminOrder) => Omit<ConfirmRequest, 'onConfirm' | 'actionLabel'> }

/** Kargoya verme bu listede yoktur: kargo bilgisiyle birlikte yapılır. */
const STEPS: Record<string, Step> = {
  APPROVED: { label: 'Ödemeyi onayla', done: 'Ödeme onaylandı', confirm: ({ totalAmount }) => ({ title: 'Ödeme onaylansın mı?', text: `${formatCurrency(totalAmount.amount)} hesabınıza ulaştıysa onaylayın. Müşteriye onay e-postası gider.` }) },
  PREPARING: { label: 'Hazırlamaya başla', done: 'Sipariş hazırlanıyor' },
  DELIVERED: { label: 'Teslim edildi', done: 'Sipariş teslim edildi' },
  CANCELLED: { label: 'Siparişi iptal et', done: 'Sipariş iptal edildi', confirm: ({ couponCode, status }) => ({ title: 'Sipariş iptal edilsin mi?', text: `Ürünler stoğa geri eklenir. ${status === 'PENDING_APPROVAL' ? '' : 'Alınan ödemeyi müşteriye sizin iade etmeniz gerekir. '}${couponCode ? `${couponCode} kuponunun kullanım hakkı geri gelmez. ` : ''}İptal geri alınamaz.`, danger: true, noteLabel: 'İptal nedeni (zorunlu, müşteriye e-postayla gider)', noteRequired: true }) },
  REFUND_REQUESTED: { label: 'İade talebi aç', done: 'İade talebi açıldı', confirm: () => ({ title: 'İade talebi açılsın mı?', text: 'Müşteriye talebinin ulaştığını bildiren bir e-posta gider. Para iadesini yaptıktan sonra iadeyi ayrıca tamamlarsınız.', noteLabel: 'Not (isteğe bağlı, müşteriye e-postayla gider)' }) },
  REFUNDED: { label: 'İadeyi tamamla', done: 'İade tamamlandı', confirm: ({ totalAmount }) => ({ title: 'İade tamamlansın mı?', text: `${formatCurrency(totalAmount.amount)} müşteriye geri ödendiyse tamamlayın. Ürünler stoğa kendiliğinden eklenmez. Bu işlem geri alınamaz.`, danger: true, noteLabel: 'Not (isteğe bağlı, müşteri sipariş takibinde görür)' }) },
};
/** İade talebinden hazırlığa dönmek, ilk kez hazırlamaktan farklı adlandırılır. */
const stepFor = (order: AdminOrder, status: string): Step => (status === 'PREPARING' && order.status === 'REFUND_REQUESTED' ? { label: 'Talebi kapat, hazırlığa dön', done: 'Sipariş yeniden hazırlanıyor' } : STEPS[status]);

/** Her durumda öne çıkan adım; diğerleri ikincil durur. */
const MAIN_STEP: Record<string, string> = { PENDING_APPROVAL: 'APPROVED', APPROVED: 'PREPARING', SHIPPED: 'DELIVERED', REFUND_REQUESTED: 'REFUNDED' };

export function OrderActions({ order, onChanged }: { order: AdminOrder; onChanged: (order: AdminOrder) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [editingCargo, setEditingCargo] = useState(false);

  const change = async (status: string, note?: string) => { onChanged(await services.admin.updateOrderStatus(order.id, status, note)); showToast(stepFor(order, status).done); };
  const run = async (status: string) => {
    const step = stepFor(order, status); const question = step.confirm?.(order);
    if (question) { setRequest({ ...question, actionLabel: step.label, onConfirm: (note) => change(status, note) }); return; }
    setBusy(true);
    try { await change(status); } catch (caught) { showToast(errorText(caught), { tone: 'error' }); } finally { setBusy(false); }
  };

  const shipping = order.status === 'PREPARING'; const shipped = order.status === 'SHIPPED';
  const main = order.nextStatuses.find((status) => status === MAIN_STEP[order.status]);
  const others = order.nextStatuses.filter((status) => status !== main && STEPS[status]);
  const waitingForEmail = !main && order.status !== 'CANCELLED' && emailUndelivered(order.latestEmail);
  return (
    <Panel title="Sıradaki adım" className="order-actions">
      {order.status === 'PENDING_APPROVAL' && (
        <>
          <p>Hesabınızda bu tutarı ve açıklamayı arayın.</p>
          <dl className="admin-totals">
            <div><dt>Beklenen tutar</dt><dd>{formatCurrency(order.totalAmount.amount)}</dd></div>
            <div><dt>Açıklama</dt><dd>{order.orderNumber} <CopyButton value={order.orderNumber} label="Sipariş numarası" /></dd></div>
            <div><dt>Son ödeme günü</dt><dd>{formatLongDate(order.paymentDueDate)}</dd></div>
          </dl>
          <p className="admin-note">Sipariş kendiliğinden iptal olmaz. Ödeme gelmezse siparişi iptal edin; ürünler o zaman stoğa döner.</p>
        </>
      )}
      {waitingForEmail && <p className="admin-note">Müşteriye son e-posta gönderilmeden sipariş ilerletilemez. Durumu "Müşteri e-postası" bölümünde görürsünüz.</p>}
      {!order.nextStatuses.length && !waitingForEmail && <p className="admin-note">Bu sipariş kapandı, yapılacak bir işlem yok.</p>}
      {shipped && !editingCargo && <p>{order.cargoCompany} ile gönderildi. {order.cargoTrackingLink && <a href={order.cargoTrackingLink} target="_blank" rel="noreferrer">Gönderiyi takip et</a>}</p>}
      {(shipping || (shipped && editingCargo)) && <CargoForm order={order} onSaved={(saved) => { setEditingCargo(false); onChanged(saved); }} />}
      <div className="admin-actions">
        {main && <PrimaryButton fullWidth={false} disabled={busy} onClick={() => void run(main)}>{stepFor(order, main).label}</PrimaryButton>}
        {shipped && <button type="button" className="text-link" onClick={() => setEditingCargo((open) => !open)}>{editingCargo ? 'Düzeltmekten vazgeç' : 'Kargo bilgisini düzelt'}</button>}
        {others.map((status) => <button type="button" key={status} className={`text-link ${status === 'CANCELLED' ? 'danger' : ''}`} disabled={busy} onClick={() => void run(status)}>{stepFor(order, status).label}</button>)}
      </div>
      {request && <ConfirmDialog request={request} onClose={() => setRequest(null)} />}
    </Panel>
  );
}

function CargoForm({ order, onSaved }: { order: AdminOrder; onSaved: (order: AdminOrder) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const correcting = order.status === 'SHIPPED';
  const { form, field, saving, submit } = useForm({ initial: { cargoCompany: order.cargoCompany ?? '', trackingLink: order.cargoTrackingLink ?? '' }, rules: cargoRules });
  const save = submit(async ({ cargoCompany, trackingLink }) => {
    onSaved(await services.admin.setCargo(order.id, cargoCompany.trim(), trackingLink.trim()));
    showToast(correcting ? 'Kargo bilgisi düzeltildi' : 'Sipariş kargoya verildi');
  });
  return (
    <form className="admin-form" ref={form} noValidate onSubmit={(event) => void save(event)}>
      <FormField id="cargo-company" label="Kargo firması" list="cargo-companies" autoComplete="off" {...field('cargoCompany')} />
      <datalist id="cargo-companies">{CARGO_COMPANIES.map((name) => <option key={name} value={name} />)}</datalist>
      <FormField id="cargo-link" label="Takip bağlantısı" type="url" inputMode="url" placeholder="https://" {...field('trackingLink')} />
      <p className="admin-note wide">{correcting ? 'Kaydedince müşteriye düzeltilmiş bağlantıyla yeni bir e-posta gider.' : 'Müşteriye takip bağlantısını içeren bir e-posta gider.'}</p>
      <PrimaryButton fullWidth={false} disabled={saving}>{correcting ? 'Düzeltmeyi kaydet' : 'Kargoya ver'}</PrimaryButton>
    </form>
  );
}
