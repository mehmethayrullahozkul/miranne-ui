import { useEffect, type ReactNode } from 'react';
import { Badge } from '../../components/Badge';
import { CopyButton } from '../../components/CopyButton';
import { OrderProgress } from '../../components/OrderProgress';
import { LEGAL_TITLES, orderStatusLabel } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import type { Address, AdminOrder } from '../../models';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { useLoad } from './adminHooks';
import { adminHref } from './adminRoute';
import { ORDER_STATUS_TONES } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';
import { OrderActions } from './OrderActions';
import { OrderEmailPanel } from './OrderEmail';

/** E-posta beklerken sipariş bu aralıklarla yenilenir: ilk gönderim saniyeler, sonraki denemeler dakikalar sürer. */
const FIRST_ATTEMPT_REFRESH_MS = 5000;
const RETRY_REFRESH_MS = 30000;

export function OrderDetail({ id }: { id: string }) {
  const { services } = useRuntime();
  const state = useLoad(() => services.admin.getOrder(id), [id, services]);
  const order = state.data;
  const { reload } = state;
  useEffect(() => {
    if (order?.latestEmail?.status !== 'PENDING') return;
    const timer = window.setTimeout(() => void reload(), order.latestEmail.attemptCount ? RETRY_REFRESH_MS : FIRST_ATTEMPT_REFRESH_MS);
    return () => window.clearTimeout(timer);
  }, [order, reload]);
  return (
    <>
      <AdminHeader back={{ section: 'orders', label: 'Siparişler' }} title={order?.orderNumber ?? 'Sipariş'} note={order && formatDateTime(order.createdAt)}>
        {order && <Badge tone={ORDER_STATUS_TONES[order.status]}>{orderStatusLabel(order.status)}</Badge>}
      </AdminHeader>
      <Loaded {...state}>
        {(loaded) => (
          <div className="admin-columns">
            <div className="admin-stack">
              <OrderActions order={loaded} onChanged={state.setData} />
              {loaded.latestEmail && <OrderEmailPanel orderId={loaded.id} email={loaded.latestEmail} onChanged={state.setData} />}
              <Panel title="Ürünler"><OrderLines order={loaded} /></Panel>
              <Panel title="Durum geçmişi"><OrderProgress order={loaded} detailed /></Panel>
            </div>
            <div className="admin-stack"><CustomerPanels order={loaded} /></div>
          </div>
        )}
      </Loaded>
    </>
  );
}

function OrderLines({ order }: { order: AdminOrder }) {
  const { items, subtotal, discountAmount, couponCode, shippingCost, totalAmount } = order;
  return (
    <>
      <ul className="admin-lines">
        {items.map((item) => (
          <li key={`${item.productId}/${item.sizeOptionId}`}>
            <span><a href={adminHref('products', item.productId)}>{item.productName}</a><small>Ölçü: {item.sizeName}, {item.quantity} × {formatCurrency(item.unitPrice.amount)}</small></span>
            <b>{formatCurrency(item.subtotal.amount)}</b>
          </li>
        ))}
      </ul>
      <dl className="admin-totals">
        <div><dt>Ürünler</dt><dd>{formatCurrency(subtotal.amount)}</dd></div>
        <div><dt>Kullanılan kupon</dt><dd>{couponCode ? <a href={adminHref('coupons', undefined, { ara: couponCode })}>{couponCode}</a> : 'Yok'}</dd></div>
        {discountAmount.amount > 0 && <div><dt>Kupon indirimi</dt><dd>-{formatCurrency(discountAmount.amount)}</dd></div>}
        <div><dt>Kargo</dt><dd>{shippingCost.amount > 0 ? formatCurrency(shippingCost.amount) : 'Ücretsiz'}</dd></div>
        <div className="total"><dt>Toplam</dt><dd>{formatCurrency(totalAmount.amount)}</dd></div>
      </dl>
    </>
  );
}

const addressLines = ({ fullName, phone, addressLine, neighborhood, postalCode, district, city }: Address) => [
  fullName, phone, addressLine, neighborhood, [postalCode, `${district} / ${city}`].filter(Boolean).join(' '),
].filter((line): line is string => Boolean(line));

function AddressPanel({ title, address }: { title: string; address: Address }) {
  const lines = addressLines(address);
  return <Panel title={title} action={<CopyButton value={lines.join('\n')} label={title} />}><address>{lines.map((line) => <span key={line}>{line}</span>)}</address></Panel>;
}

function CustomerPanels({ order }: { order: AdminOrder }) {
  const { shippingAddress, billingAddress, giftWrapping, giftNote, notes, legalAcceptance } = order;
  const sameAddress = !billingAddress.fullName || addressLines(billingAddress).join() === addressLines(shippingAddress).join();
  return (
    <>
      {(giftWrapping || giftNote || notes) && (
        <Panel title="Müşterinin istekleri">
          <dl className="admin-facts">
            {giftWrapping && <Fact label="Hediye paketi">İsteniyor</Fact>}
            {giftNote && <Fact label="Hediye notu">{giftNote}</Fact>}
            {notes && <Fact label="Sipariş notu">{notes}</Fact>}
          </dl>
        </Panel>
      )}
      <AddressPanel title="Teslimat adresi" address={shippingAddress} />
      <Panel title="Müşteri"><Customer order={order} /></Panel>
      {!sameAddress && <AddressPanel title="Fatura adresi" address={billingAddress} />}
      {legalAcceptance.preInformationVersion > 0 && (
        <Panel title="Onaylanan metinler">
          <dl className="admin-facts">
            <Fact label={LEGAL_TITLES.PRE_INFORMATION}>Sürüm {legalAcceptance.preInformationVersion}</Fact>
            <Fact label={LEGAL_TITLES.DISTANCE_SALES}>Sürüm {legalAcceptance.distanceSalesVersion}</Fact>
            <Fact label="Onay zamanı">{formatDateTime(legalAcceptance.acceptedAt)}</Fact>
          </dl>
        </Panel>
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}

function Customer({ order: { guest, userId } }: { order: AdminOrder }) {
  const { services } = useRuntime();
  const member = useLoad(async () => (userId ? services.admin.getUser(userId) : undefined), [services, userId]);
  const contact = guest ?? member.data;
  if (!contact) return <p className="admin-note">{member.error || 'Yükleniyor'}</p>;
  return (
    <dl className="admin-facts">
      <Fact label={guest ? 'Misafir' : 'Üye'}>{contact.firstName} {contact.lastName}</Fact>
      <Fact label="E-posta"><a href={`mailto:${contact.email}`}>{contact.email}</a></Fact>
      {contact.phone && <Fact label="Telefon"><a href={`tel:${contact.phone}`}>{contact.phone}</a></Fact>}
    </dl>
  );
}
