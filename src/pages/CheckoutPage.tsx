import { useEffect, useState, type FormEvent } from 'react';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Address, CheckoutPreferences, GuestCheckoutDetails, Order } from '../models';
import { clearGuestCheckoutDraft, loadGuestCheckoutDraft, saveCheckoutReceipt, saveGuestCheckoutDraft } from '../services/checkoutStorage';
import { formatCurrency } from '../utils/formatters';
import { PageTitle } from './FavoritesPage';

type OrderMode = 'member' | 'guest';
type Copy = Record<string, string>;

const guestFields: Array<{ key: keyof GuestCheckoutDetails; label: string; type?: string; optional?: boolean }> = [
  { key: 'firstName', label: 'firstName' }, { key: 'lastName', label: 'lastName' },
  { key: 'email', label: 'email', type: 'email' }, { key: 'phone', label: 'phone', type: 'tel' },
  { key: 'title', label: 'addressTitle' }, { key: 'city', label: 'city' },
  { key: 'district', label: 'district' }, { key: 'neighborhood', label: 'neighborhood', optional: true },
  { key: 'addressLine', label: 'addressLine' }, { key: 'postalCode', label: 'postalCode', optional: true },
];

const cardFields = [
  { key: 'cardHolderName', label: 'cardHolderName', inputMode: 'text' as const, autoComplete: 'cc-name' },
  { key: 'cardNumber', label: 'cardNumber', inputMode: 'numeric' as const, autoComplete: 'cc-number' },
  { key: 'expireMonth', label: 'expireMonth', inputMode: 'numeric' as const, autoComplete: 'cc-exp-month' },
  { key: 'expireYear', label: 'expireYear', inputMode: 'numeric' as const, autoComplete: 'cc-exp-year' },
  { key: 'cvc', label: 'cvc', inputMode: 'numeric' as const, autoComplete: 'cc-csc' },
] as const;

export function CheckoutPage() {
  const { services } = useRuntime();
  const { data, user, cartItems, cartTotal, clearCart, loginUser, navigate } = useApp();
  const initialDraft = loadGuestCheckoutDraft();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState('');
  const [guest, setGuest] = useState<GuestCheckoutDetails>(initialDraft.details);
  const [preferences, setPreferences] = useState<CheckoutPreferences>(initialDraft.preferences);
  const [order, setOrder] = useState<Order | null>(null);
  const [orderMode, setOrderMode] = useState<OrderMode | null>(null);
  const [paymentHtml, setPaymentHtml] = useState('');
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loginPending, setLoginPending] = useState(false);
  const [card, setCard] = useState({ cardHolderName: '', cardNumber: '', expireMonth: '', expireYear: '', cvc: '' });
  const copy = data?.content.checkout;

  useEffect(() => {
    if (!user) return;
    void services.profile.getAddresses().then((items) => {
      setAddresses(items);
      setAddressId(items.find((item) => item.isDefault)?.id ?? items[0]?.id ?? '');
    }).catch((caught) => setError(caught instanceof Error ? caught.message : 'Adresler yüklenemedi.'));
  }, [services, user]);

  useEffect(() => {
    if (!user && !order) saveGuestCheckoutDraft({ details: guest, preferences });
  }, [guest, order, preferences, user]);

  if (!copy) return null;

  const signInAtCheckout = async () => {
    setLoginPending(true); setError('');
    try { await loginUser(ROUTES.CHECKOUT); }
    catch (caught) { setError(caught instanceof Error ? caught.message : copy.paymentError); }
    finally { setLoginPending(false); }
  };

  const createOrder = async (event: FormEvent) => {
    event.preventDefault(); setSubmitting(true); setError('');
    try {
      const mode: OrderMode = user ? 'member' : 'guest';
      const common = { giftWrapping: preferences.giftWrapping, giftNote: preferences.giftNote || undefined, notes: preferences.notes || undefined };
      const created = user
        ? await services.orders.create({ shippingAddressId: addressId, billingAddressId: addressId, ...common })
        : await services.orders.createGuest({
          firstName: guest.firstName, lastName: guest.lastName, email: guest.email, phone: guest.phone,
          shippingAddress: { title: guest.title, fullName: `${guest.firstName} ${guest.lastName}`.trim(), phone: guest.phone, city: guest.city, district: guest.district, neighborhood: guest.neighborhood, addressLine: guest.addressLine, postalCode: guest.postalCode },
          items: cartItems.map((item) => ({ productId: item.product.id, quantity: item.quantity })), ...common,
        });
      setOrder(created); setOrderMode(mode); await clearCart();
    } catch (caught) { setError(caught instanceof Error ? caught.message : copy.orderError); }
    finally { setSubmitting(false); }
  };

  const startPayment = async (event: FormEvent) => {
    event.preventDefault(); if (!order) return;
    setSubmitting(true); setError('');
    try { setPaymentHtml(await services.payments.initialize({ orderId: order.id, ...card })); }
    catch (caught) { setError(caught instanceof Error ? caught.message : copy.paymentError); }
    finally { setSubmitting(false); }
  };

  const confirmPayment = async () => {
    if (!order || !orderMode) return;
    setSubmitting(true); setError('');
    try {
      const payment = await services.payments.getByOrderId(order.id);
      if (!['COMPLETED', 'PAID', 'SUCCESS'].includes(payment.status.toUpperCase())) throw new Error(copy.pendingPayment);
      saveCheckoutReceipt({ orderId: order.id, orderNumber: order.orderNumber, email: user?.email ?? guest.email, isGuest: orderMode === 'guest', totalAmount: order.totalAmount, completedAt: payment.paidAt ?? new Date().toISOString() });
      if (orderMode === 'guest') clearGuestCheckoutDraft();
      setComplete(true); setPaymentHtml('');
    } catch (caught) { setError(caught instanceof Error ? caught.message : copy.pendingPayment); }
    finally { setSubmitting(false); }
  };

  if (complete && order && orderMode) return <OrderSuccess order={order} mode={orderMode} copy={copy} onNavigate={navigate} />;
  if (!cartItems.length && !order) return <main className="account-page"><PageTitle title={copy.emptyTitle} /><div className="account-empty">{copy.empty}</div></main>;

  return (
    <main className="account-page checkout-page">
      <PageTitle title={copy.title} subtitle={order ? order.orderNumber : formatCurrency(cartTotal)} />
      {!order && <CheckoutFlowPanel copy={copy} userName={user ? `${user.firstName} ${user.lastName}` : null} loginPending={loginPending} onLogin={() => void signInAtCheckout()} />}
      {error && <p className="page-error" role="alert">{error}</p>}
      {paymentHtml && order ? (
        <section className="three-ds-card checkout-verification">
          <h2>{copy.verificationTitle}</h2><p>{copy.verificationHint}</p>
          <iframe title={copy.verificationTitle} srcDoc={paymentHtml} sandbox="allow-forms allow-scripts" />
          <PrimaryButton disabled={submitting} onClick={() => void confirmPayment()}>{submitting ? copy.checkingPayment : copy.confirmPayment}</PrimaryButton>
        </section>
      ) : !order ? (
        <form className="checkout-layout" onSubmit={(event) => void createOrder(event)}>
          <section className="checkout-main-column">
            <DeliverySection copy={copy} user={Boolean(user)} addresses={addresses} addressId={addressId} guest={guest} onAddressChange={setAddressId} onGuestChange={setGuest} onManageAddresses={() => navigate(ROUTES.ADDRESSES)} />
            <PreferencesSection copy={copy} preferences={preferences} onChange={setPreferences} />
          </section>
          <CheckoutSummary copy={copy} total={cartTotal} />
          <button className="account-submit checkout-submit" disabled={submitting || (Boolean(user) && !addressId)}>{submitting ? copy.creatingOrder : copy.createOrder}</button>
        </form>
      ) : (
        <form className="checkout-layout" onSubmit={(event) => void startPayment(event)}>
          <section className="account-form-card">
            <h2>{copy.paymentTitle}</h2><p className="checkout-section-hint">{copy.paymentHint}</p>
            <div className="account-form">
              {cardFields.map((field) => <label key={field.key}><span>{copy[field.label]}</span><input required inputMode={field.inputMode} autoComplete={field.autoComplete} value={card[field.key]} onChange={(event) => setCard({ ...card, [field.key]: event.target.value })} /></label>)}
            </div>
          </section>
          <CheckoutSummary copy={copy} total={order.totalAmount.amount} />
          <button className="account-submit checkout-submit" disabled={submitting}>{submitting ? copy.startingPayment : copy.startPayment}</button>
        </form>
      )}
    </main>
  );
}

function CheckoutFlowPanel({ copy, userName, loginPending, onLogin }: { copy: Copy; userName: string | null; loginPending: boolean; onLogin: () => void }) {
  return userName ? (
    <section className="checkout-flow-card member"><span>{copy.memberFlow}</span><div><h2>{copy.memberGreeting}, {userName}</h2><p>{copy.memberHint}</p></div></section>
  ) : (
    <section className="checkout-flow-card guest"><span>{copy.guestFlow}</span><div><h2>{copy.guestTitle}</h2><p>{copy.guestHint}</p><small>{copy.localDraftHint}</small></div><div className="checkout-login-callout"><div><b>{copy.loginQuestion}</b><p>{copy.loginBenefit}</p></div><PrimaryButton type="button" variant="secondary" fullWidth={false} disabled={loginPending} onClick={onLogin}>{copy.loginAction}</PrimaryButton></div></section>
  );
}

function DeliverySection({ copy, user, addresses, addressId, guest, onAddressChange, onGuestChange, onManageAddresses }: { copy: Copy; user: boolean; addresses: Address[]; addressId: string; guest: GuestCheckoutDetails; onAddressChange: (id: string) => void; onGuestChange: (details: GuestCheckoutDetails) => void; onManageAddresses: () => void }) {
  return <section className="account-form-card"><h2>{user ? copy.savedAddresses : copy.deliveryTitle}</h2>{user ? addresses.length ? <div className="address-options">{addresses.map((item) => <label key={item.id} className={addressId === item.id ? 'selected' : ''}><input type="radio" name="address" checked={addressId === item.id} onChange={() => onAddressChange(item.id)} /><span><b>{item.title}</b>{item.addressLine}, {item.district}/{item.city}</span></label>)}</div> : <div className="checkout-no-address"><p>{copy.noAddress}</p><PrimaryButton type="button" variant="secondary" onClick={onManageAddresses}>{copy.manageAddresses}</PrimaryButton></div> : <div className="account-form">{guestFields.map((field) => <label key={field.key}><span>{copy[field.label]}</span><input required={!field.optional} type={field.type ?? 'text'} autoComplete={autoCompleteFor(field.key)} value={guest[field.key]} onChange={(event) => onGuestChange({ ...guest, [field.key]: event.target.value })} /></label>)}</div>}</section>;
}

function PreferencesSection({ copy, preferences, onChange }: { copy: Copy; preferences: CheckoutPreferences; onChange: (value: CheckoutPreferences) => void }) {
  return <section className="account-form-card checkout-preferences"><h2>{copy.preferencesTitle}</h2><div className="account-form"><label className="checkbox-field"><input type="checkbox" checked={preferences.giftWrapping} onChange={(event) => onChange({ ...preferences, giftWrapping: event.target.checked })} /><span>{copy.giftWrapping}</span></label>{preferences.giftWrapping && <label><span>{copy.giftNote}</span><input value={preferences.giftNote} onChange={(event) => onChange({ ...preferences, giftNote: event.target.value })} /></label>}<label><span>{copy.notes}</span><input value={preferences.notes} onChange={(event) => onChange({ ...preferences, notes: event.target.value })} /></label></div></section>;
}

function CheckoutSummary({ copy, total }: { copy: Copy; total: number }) {
  return <aside className="checkout-summary"><h2>{copy.summaryTitle}</h2><div><span>{copy.products}</span><b>{formatCurrency(total)}</b></div><div><span>{copy.shipping}</span><b>{copy.free}</b></div><footer><span>{copy.total}</span><strong>{formatCurrency(total)}</strong></footer></aside>;
}

function OrderSuccess({ order, mode, copy, onNavigate }: { order: Order; mode: OrderMode; copy: Copy; onNavigate: (route: string) => void }) {
  const target = mode === 'member' ? ROUTES.ORDERS : `${ROUTES.TRACK_ORDER}?order=${encodeURIComponent(order.orderNumber)}`;
  return <main className="account-page checkout-success"><section className="checkout-success-card"><div className="success-check" aria-hidden="true">✓</div><span>{mode === 'member' ? copy.memberFlow : copy.guestFlow}</span><h1>{copy.successTitle}</h1><p>{mode === 'member' ? copy.successMember : copy.successGuest}</p><dl><div><dt>{copy.orderNumber}</dt><dd>{order.orderNumber}</dd></div><div><dt>{copy.total}</dt><dd>{formatCurrency(order.totalAmount.amount)}</dd></div></dl><div className="checkout-success-actions"><PrimaryButton onClick={() => onNavigate(target)}>{mode === 'member' ? copy.viewOrders : copy.trackOrder}</PrimaryButton><PrimaryButton variant="secondary" onClick={() => onNavigate(ROUTES.HOME)}>{copy.continueShopping}</PrimaryButton></div></section></main>;
}

function autoCompleteFor(key: keyof GuestCheckoutDetails): string {
  const values: Partial<Record<keyof GuestCheckoutDetails, string>> = { firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', city: 'address-level1', district: 'address-level2', addressLine: 'street-address', postalCode: 'postal-code' };
  return values[key] ?? 'off';
}
