import { useEffect, useState, type FormEvent } from 'react';
import { FormField } from '../components/FormField';
import { OrderCard } from '../components/OrderCard';
import { PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Order } from '../models';
import { ApiError } from '../services/httpClient';
import { queryOf } from '../utils/routes';

const tokenKey = (orderNumber: string) => `miranne.checkout-token.${orderNumber}`;

export function TrackOrderPage() {
  const { services } = useRuntime();
  const { route } = useApp();
  const initialNumber = queryOf(route).get('order') ?? '';
  const [number, setNumber] = useState(initialNumber);
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  /** Siparişi veren sekmede e-posta yazmadan da açılır; bu izin yarım saat sonra biter, o zaman e-posta gerekir. */
  const hasToken = sessionStorage.getItem(tokenKey(number.trim())) !== null;
  const track = async (orderNumber: string, typedEmail: string) => {
    setError('');
    const checkoutToken = sessionStorage.getItem(tokenKey(orderNumber)) ?? undefined;
    try { setOrder(await services.orders.track(orderNumber, { checkoutToken, email: typedEmail || undefined })); }
    catch (caught) {
      const denied = caught instanceof ApiError && caught.status === 404;
      if (denied) sessionStorage.removeItem(tokenKey(orderNumber));
      setOrder(null);
      setError(denied && !typedEmail ? 'Siparişi görmek için sipariş verirken kullandığınız e-posta adresini yazın.' : caught instanceof Error ? caught.message : 'Sipariş bulunamadı.');
    }
  };
  useEffect(() => { if (initialNumber && sessionStorage.getItem(tokenKey(initialNumber))) void track(initialNumber, ''); }, [initialNumber, services]);
  const submit = async (event: FormEvent) => { event.preventDefault(); await track(number.trim(), email.trim()); };

  return (
    <main className="account-page">
      <PageTitle title="Sipariş takibi" subtitle="Siparişi verirken kullandığınız e-posta adresini yazın." />
      <form className="tracking-form" onSubmit={(event) => void submit(event)}>
        <FormField id="track-number" label="Sipariş numarası" required value={number} onChange={(event) => setNumber(event.target.value)} />
        <FormField id="track-email" label="E-posta adresi" type="email" autoComplete="email" required={!hasToken} value={email} onChange={(event) => setEmail(event.target.value)} />
        <PrimaryButton>Siparişi bul</PrimaryButton>
      </form>
      {error && <p className="page-error" role="alert">{error}</p>}
      {order && <div className="tracking-result"><OrderCard order={order} detailed /></div>}
    </main>
  );
}
