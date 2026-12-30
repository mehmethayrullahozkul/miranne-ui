import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AddressDialog } from '../components/AddressDialog';
import { BankTransferCard } from '../components/BankTransferCard';
import { CityDistrictFields } from '../components/CityDistrictFields';
import { CHECKOUT_ERROR_ID, CheckoutSummary } from '../components/CheckoutSummary';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmailCodeDialog } from '../components/EmailCodeDialog';
import { isCompleteCode } from '../components/EmailCodeField';
import { EmptyState } from '../components/EmptyState';
import { CheckboxField, FormField, PhoneField } from '../components/FormField';
import { Icon } from '../components/Icon';
import { LEGAL_CONSENT_ID, LegalConsent } from '../components/LegalConsent';
import { PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { GUEST_EMAIL_HAS_ACCOUNT, INVALID_VERIFICATION_CODE, LEGAL_TEXTS_CHANGED, ORDER_TOTAL_CHANGED, ROUTES, SHIPPING_COST_CHANGED, VERIFICATION_CODE_RESEND_TOO_SOON } from '../constants/app';
import { EMPTY_CHECKOUT_PREFERENCES, EMPTY_GUEST_CHECKOUT } from '../constants/checkout';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import { useCoupon } from '../hooks/useCoupon';
import { useOrderTexts } from '../hooks/useOrderTexts';
import type { Address, CheckoutPreferences, GuestCheckoutDetails, Order } from '../models';
import { ApiError } from '../services/httpClient';
import { payableTotal } from '../utils/cart';
import { checkoutKeyFor, clearCheckoutDraft, readCheckoutDraft, saveCheckoutDraft } from '../utils/checkoutDraft';
import { formatCurrency } from '../utils/formatters';
import { shippingCost } from '../utils/shipping';
import { guestCheckoutRules, hasErrors, validate, type FieldErrors } from '../utils/validation';

type Copy = Record<string, string>;
type OrderMode = 'member' | 'guest';

const guestFields: Array<{ key: keyof GuestCheckoutDetails; label: string; type?: string }> = [
  { key: 'firstName', label: 'firstName' }, { key: 'lastName', label: 'lastName' },
  { key: 'email', label: 'email', type: 'email' }, { key: 'phone', label: 'phone' },
  { key: 'title', label: 'addressTitle' }, { key: 'city', label: 'city' },
  { key: 'neighborhood', label: 'neighborhood' },
  { key: 'addressLine', label: 'addressLine' }, { key: 'postalCode', label: 'postalCode' },
];

export function CheckoutPage() {
  const { services } = useRuntime();
  const { data, user, cartItems, cartTotal, clearCart, refreshPrices, loginUser, navigate } = useApp();
  const coupon = useCoupon();
  const { texts, failed: textsFailed, reload: reloadTexts } = useOrderTexts();
  const [accepted, setAccepted] = useState(false);
  const [consentError, setConsentError] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [draft] = useState(readCheckoutDraft);
  const [addressId, setAddressId] = useState(draft.addressId ?? '');
  const [addingAddress, setAddingAddress] = useState(false);
  const [guest, setGuest] = useState<GuestCheckoutDetails>({ ...EMPTY_GUEST_CHECKOUT, ...draft.guest });
  const [preferences, setPreferences] = useState<CheckoutPreferences>({ ...EMPTY_CHECKOUT_PREFERENCES, ...draft.preferences });
  const [order, setOrder] = useState<Order | null>(null);
  const [orderMode, setOrderMode] = useState<OrderMode | null>(null);
  const [error, setError] = useState('');
  const [loginRequired, setLoginRequired] = useState(false);
  const [guestErrors, setGuestErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  /** Misafire kodun gönderildiği adres ve an; adres değişirse kod adımı kapanır. */
  const [guestCode, setGuestCode] = useState<{ email: string; sentAt: number } | null>(draft.guestCode ?? null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const copy = data?.content.checkout;

  useEffect(() => {
    if (!user) return;
    void services.profile.getAddresses().then((items) => {
      setAddresses(items);
      setAddressId((current) => (items.find((item) => item.id === current) ?? items.find((item) => item.isDefault) ?? items[0])?.id ?? '');
    }).catch((caught) => setError(caught instanceof Error ? caught.message : 'Adresler yüklenemedi.'));
  }, [services.profile, user]);

  // Sayfa yenilenince ya da giriş yapıp dönünce form dolu kalır.
  useEffect(() => saveCheckoutDraft({ guest, preferences, addressId, guestCode }), [addressId, guest, guestCode, preferences]);

  if (!data || !copy) return null;

  const signInAtCheckout = async () => {
    setSubmitting(true); setError('');
    try { await loginUser(ROUTES.CHECKOUT); }
    catch (caught) { setError(caught instanceof Error ? caught.message : copy.loginError); setSubmitting(false); }
  };

  const guestEmail = guest.email.trim();
  const codeSent = !user && guestCode?.email === guestEmail;

  const sendGuestCode = async () => {
    setSubmitting(true); setError(''); setLoginRequired(false); setCodeError('');
    try {
      await services.orders.sendGuestVerificationCode(guestEmail);
      setGuestCode({ email: guestEmail, sentAt: Date.now() }); setCode('');
      setCodeDialogOpen(true);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : copy.orderError;
      if (caught instanceof ApiError && caught.code === VERIFICATION_CODE_RESEND_TOO_SOON) {
        // Önceki kod hâlâ geçerli; pencere açılsın, hata orada görünsün.
        if (!codeSent) setGuestCode({ email: guestEmail, sentAt: Date.now() });
        setCodeError(message); setCodeDialogOpen(true);
      } else if (codeDialogOpen) setCodeError(message);
      else { setError(message); setLoginRequired(caught instanceof ApiError && caught.code === GUEST_EMAIL_HAS_ACCOUNT); }
    } finally { setSubmitting(false); }
  };

  const changeGuest = (changes: Partial<GuestCheckoutDetails>) => {
    setGuest((current) => ({ ...current, ...changes }));
    setGuestErrors((current) => ({ ...current, ...Object.fromEntries(Object.keys(changes).map((key) => [key, undefined])) }));
  };

  const createOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (user && !addressId) return;
    if (!user) {
      const nextErrors = validate(guest, guestCheckoutRules);
      setGuestErrors(nextErrors);
      if (hasErrors(nextErrors)) {
        setError('Lütfen işaretli alanları düzeltin.');
        window.requestAnimationFrame(() => document.querySelector<HTMLElement>('.checkout-main-column [aria-invalid="true"]')?.focus());
        return;
      }
    }
    if (!accepted) {
      setConsentError(copy.legalRequired);
      document.getElementById(LEGAL_CONSENT_ID)?.focus();
      return;
    }
    if (!user) {
      if (codeSent) setCodeDialogOpen(true);
      else await sendGuestCode();
      return;
    }
    await placeOrder();
  };

  const confirmCodeAndOrder = async () => {
    if (!isCompleteCode(code)) { setCodeError(data.content.auth.invalidCode); return; }
    setCodeError('');
    await placeOrder();
  };

  const placeOrder = async () => {
    if (!texts) return;
    setSubmitting(true); setError(''); setLoginRequired(false);
    try {
      const shipping = shippingCost(data.shipping, cartTotal);
      const contents = { shippingCost: shipping, totalAmount: payableTotal(cartTotal, coupon.applied?.discount ?? 0, shipping), couponCode: coupon.applied?.code, giftWrapping: preferences.giftWrapping, giftNote: preferences.giftNote || undefined, notes: preferences.notes || undefined };
      const confirmation = { preInformationVersion: texts.preInformation.version, distanceSalesVersion: texts.distanceSales.version };
      const mode: OrderMode = user ? 'member' : 'guest';
      const memberOrder = { shippingAddressId: addressId, billingAddressId: addressId, ...contents };
      const guestOrder = {
          firstName: guest.firstName, lastName: guest.lastName, email: guestEmail, phone: guest.phone,
          shippingAddress: { title: guest.title, fullName: `${guest.firstName} ${guest.lastName}`.trim(), phone: guest.phone, city: guest.city, district: guest.district, neighborhood: guest.neighborhood, addressLine: guest.addressLine, postalCode: guest.postalCode },
          billingAddress: { type: 'SAME_AS_SHIPPING' as const },
          items: cartItems.map((item) => ({ productId: item.product.id, sizeOptionId: item.size.sizeOptionId, quantity: item.quantity })),
          ...contents,
      };
      const result = user
        ? { order: await services.orders.create({ ...memberOrder, ...confirmation, checkoutKey: checkoutKeyFor(memberOrder) }), checkoutToken: '' }
        : await services.orders.createGuest({ ...guestOrder, ...confirmation, emailVerificationCode: code, checkoutKey: checkoutKeyFor(guestOrder) });
      const created = result.order;
      clearCheckoutDraft();
      setOrder(created);
      setOrderMode(mode);
      if (result.checkoutToken) sessionStorage.setItem(`miranne.checkout-token.${created.orderNumber}`, result.checkoutToken);
      coupon.remove();
      await clearCart();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : copy.orderError;
      if (caught instanceof ApiError && caught.code === INVALID_VERIFICATION_CODE) { setCodeError(message); return; }
      setCodeDialogOpen(false);
      setError(message);
      window.requestAnimationFrame(() => document.getElementById(CHECKOUT_ERROR_ID)?.focus());
      setLoginRequired(caught instanceof ApiError && caught.code === GUEST_EMAIL_HAS_ACCOUNT);
      if (!(caught instanceof ApiError)) return;
      // Sepet yenilenince kupon indirimi de yeniden hesaplanır.
      if (caught.code === SHIPPING_COST_CHANGED || caught.code === ORDER_TOTAL_CHANGED) await refreshPrices().catch(() => undefined);
      if (caught.code === LEGAL_TEXTS_CHANGED) { setAccepted(false); await reloadTexts(); }
    } finally { setSubmitting(false); }
  };

  if (order && orderMode) return <OrderSuccess order={order} mode={orderMode} copy={copy} onNavigate={navigate} />;
  if (!cartItems.length) return <main className="account-page"><PageTitle title={copy.emptyTitle} /><EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={copy.continueShopping} onAction={() => navigate(ROUTES.PRODUCTS)} /></main>;

  return (
    <main className="account-page checkout-page">
      <PageTitle title={copy.title} />
      <CheckoutFlowPanel copy={copy} userName={user ? `${user.firstName} ${user.lastName}` : null} submitting={submitting} onLogin={() => void signInAtCheckout()} />
      <form className="checkout-layout" noValidate onSubmit={(event) => void createOrder(event)}>
        <section className="checkout-main-column">
          <DeliverySection copy={copy} member={Boolean(user)} addresses={addresses} addressId={addressId} guest={guest} guestErrors={guestErrors} onAddressChange={setAddressId} onGuestChange={changeGuest} onAddAddress={() => setAddingAddress(true)} />
          <PreferencesSection copy={copy} preferences={preferences} onChange={setPreferences} />
        </section>
        <CheckoutSummary coupon={coupon} error={error} submitting={submitting} disabled={submitting || coupon.checking || !texts || (Boolean(user) && !addressId)} onLogin={loginRequired ? () => void signInAtCheckout() : undefined}>
          <LegalConsent texts={texts} failed={textsFailed} accepted={accepted} error={consentError} onReload={() => void reloadTexts()} onChange={(next) => { setAccepted(next); setConsentError(''); }} />
        </CheckoutSummary>
      </form>
      {addingAddress && <AddressDialog onSaved={(address) => { setAddresses((current) => [...current, address]); setAddressId(address.id); }} onClose={() => setAddingAddress(false)} />}
      {codeDialogOpen && codeSent && guestCode && <EmailCodeDialog title={copy.guestCodeTitle} hint={copy.guestCodeHint} confirmLabel={submitting ? copy.creatingOrder : copy.createOrder} email={guestEmail} sentAt={guestCode.sentAt} code={code} error={codeError} submitting={submitting} onCodeChange={(value) => { setCode(value); setCodeError(''); }} onResend={() => void sendGuestCode()} onConfirm={() => void confirmCodeAndOrder()} onClose={() => setCodeDialogOpen(false)} />}
    </main>
  );
}

function CheckoutFlowPanel({ copy, userName, submitting, onLogin }: { copy: Copy; userName: string | null; submitting: boolean; onLogin: () => void }) {
  return userName
    ? <section className="checkout-flow-card"><div><h2>{copy.memberGreeting}, {userName}</h2><p>{copy.memberHint}</p></div></section>
    : <section className="checkout-flow-card"><div><h2>{copy.loginQuestion}</h2><p>{copy.loginBenefit}</p></div><PrimaryButton type="button" variant="secondary" fullWidth={false} disabled={submitting} onClick={onLogin}>{copy.loginAction}</PrimaryButton></section>;
}

interface DeliverySectionProps { copy: Copy; member: boolean; addresses: Address[]; addressId: string; guest: GuestCheckoutDetails; guestErrors: FieldErrors; onAddressChange: (id: string) => void; onGuestChange: (changes: Partial<GuestCheckoutDetails>) => void; onAddAddress: () => void }

function DeliverySection({ copy, member, addresses, addressId, guest, guestErrors, onAddressChange, onGuestChange, onAddAddress }: DeliverySectionProps) {
  if (!member) return <section className="account-form-card"><h2>{copy.deliveryTitle}</h2><GuestFields copy={copy} guest={guest} errors={guestErrors} onChange={onGuestChange} /></section>;
  return (
    <section className="account-form-card">
      <h2 id="saved-addresses">{copy.savedAddresses}</h2>
      {addresses.length > 0
        ? <div className="address-options" role="radiogroup" aria-labelledby="saved-addresses">{addresses.map((item) => <label key={item.id} className={addressId === item.id ? 'selected' : ''}><input type="radio" name="address" checked={addressId === item.id} onChange={() => onAddressChange(item.id)} /><span><b>{item.title}</b>{item.addressLine}, {item.district}/{item.city}</span></label>)}</div>
        : <p className="checkout-no-address">{copy.noAddress}</p>}
      <PrimaryButton type="button" variant="secondary" fullWidth={false} className="checkout-add-address" onClick={onAddAddress}>{copy.addAddress}</PrimaryButton>
    </section>
  );
}

function GuestFields({ copy, guest, errors, onChange }: { copy: Copy; guest: GuestCheckoutDetails; errors: FieldErrors; onChange: (changes: Partial<GuestCheckoutDetails>) => void }) {
  return (
    <div className="account-form">
      {guestFields.map(({ key, label, type = 'text' }) => {
        if (key === 'phone') return <PhoneField key={key} id="guest-phone" label={copy[label]} value={guest.phone} error={errors.phone} onValueChange={(phone) => onChange({ phone })} />;
        if (key === 'city') return <CityDistrictFields key={key} idPrefix="guest" city={guest.city} district={guest.district} cityError={errors.city} districtError={errors.district} onChange={onChange} />;
        return <FormField key={key} id={`guest-${key}`} label={copy[label]} type={type} autoComplete={autoCompleteFor(key)} value={guest[key]} error={errors[key]} onChange={(event) => onChange({ [key]: event.target.value })} />;
      })}
    </div>
  );
}

function PreferencesSection({ copy, preferences, onChange }: { copy: Copy; preferences: CheckoutPreferences; onChange: (value: CheckoutPreferences) => void }) {
  return <section className="account-form-card checkout-preferences"><h2>{copy.preferencesTitle}</h2><div className="account-form"><CheckboxField label={copy.giftWrapping} checked={preferences.giftWrapping} onChange={(giftWrapping) => onChange({ ...preferences, giftWrapping })} />{preferences.giftWrapping && <FormField id="gift-note" label={copy.giftNote} value={preferences.giftNote} onChange={(event) => onChange({ ...preferences, giftNote: event.target.value })} />}<FormField id="order-notes" label={copy.notes} value={preferences.notes} onChange={(event) => onChange({ ...preferences, notes: event.target.value })} /></div></section>;
}

function OrderSuccess({ order, mode, copy, onNavigate }: { order: Order; mode: OrderMode; copy: Copy; onNavigate: (route: string) => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  // Sipariş düğmesi sayfanın altındadır; onay ve IBAN görünsün, ekran okuyucu da onayı okusun.
  useEffect(() => {
    document.querySelector('.app-scroll')?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  }, []);
  const target = mode === 'member' ? ROUTES.ORDERS : `${ROUTES.TRACK_ORDER}?order=${encodeURIComponent(order.orderNumber)}`;
  return <main className="account-page"><DocumentTitle title={copy.successTitle} /><section className="checkout-success-card"><span className="success-check"><Icon name="check" size={32} /></span><h1 ref={title} tabIndex={-1}>{copy.successTitle}</h1><p>{copy.successHint}</p><dl><div><dt>{copy.orderNumber}</dt><dd>{order.orderNumber}</dd></div><div><dt>{copy.total}</dt><dd>{formatCurrency(order.totalAmount.amount)}</dd></div></dl><BankTransferCard orderNumber={order.orderNumber} amount={order.totalAmount.amount} dueDate={order.paymentDueDate} /><p>{mode === 'member' ? copy.successMember : copy.successGuest}</p><div className="checkout-success-actions"><PrimaryButton onClick={() => onNavigate(target)}>{mode === 'member' ? copy.viewOrders : copy.trackOrder}</PrimaryButton><PrimaryButton variant="secondary" onClick={() => onNavigate(ROUTES.HOME)}>{copy.continueShopping}</PrimaryButton></div></section></main>;
}

function autoCompleteFor(key: keyof GuestCheckoutDetails): string {
  const values: Partial<Record<keyof GuestCheckoutDetails, string>> = { firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', addressLine: 'street-address', postalCode: 'postal-code' };
  return values[key] ?? 'off';
}
