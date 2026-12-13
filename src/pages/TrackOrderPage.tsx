import { useEffect, useState, type FormEvent } from 'react';
import { FormField } from '../components/FormField';
import { OrderCard } from '../components/OrderCard';
import { PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Order } from '../models';

export function TrackOrderPage() {
  const { services } = useRuntime();
  const { route } = useApp();
  const initialNumber = new URLSearchParams(route.split('?')[1] ?? '').get('order') ?? '';
  const [number, setNumber] = useState(initialNumber);
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const track = async (orderNumber: string) => {
    setError('');
    const checkoutToken = sessionStorage.getItem(`miranne.checkout-token.${orderNumber}`) ?? undefined;
    try { setOrder(await services.orders.track(orderNumber, { checkoutToken, email: checkoutToken ? undefined : email })); }
    catch (caught) { setOrder(null); setError(caught instanceof Error ? caught.message : 'Sipariş bulunamadı.'); }
  };
  useEffect(() => { if (initialNumber) void track(initialNumber); }, [initialNumber, services]);
  const submit = async (event: FormEvent) => { event.preventDefault(); await track(number.trim()); };

  return (
    <main className="account-page">
      <PageTitle title="Sipariş takibi" subtitle="Siparişi verirken kullandığınız e-posta adresini yazın." />
      <form className="tracking-form" onSubmit={(event) => void submit(event)}>
        <FormField id="track-number" label="Sipariş numarası" required value={number} onChange={(event) => setNumber(event.target.value)} />
        <FormField id="track-email" label="E-posta adresi" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <PrimaryButton>Siparişi bul</PrimaryButton>
      </form>
      {error && <p className="page-error" role="alert">{error}</p>}
      {order && <div className="tracking-result"><OrderCard order={order} detailed /></div>}
    </main>
  );
}
