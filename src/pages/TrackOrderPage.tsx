import { useEffect, useState, type FormEvent } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Order } from '../models';
import { PageTitle } from './FavoritesPage';

export function TrackOrderPage() {
  const { services } = useRuntime(); const { route } = useApp();
  const initialNumber = new URLSearchParams(route.split('?')[1] ?? '').get('order') ?? '';
  const [number, setNumber] = useState(initialNumber); const [order, setOrder] = useState<Order | null>(null); const [error, setError] = useState('');
  const track = async (orderNumber: string) => { setError(''); try { setOrder(await services.orders.track(orderNumber)); } catch (caught) { setError(caught instanceof Error ? caught.message : 'Sipariş bulunamadı.'); } };
  useEffect(() => { if (initialNumber) void track(initialNumber); }, [initialNumber, services]);
  const submit = async (e: FormEvent) => { e.preventDefault(); await track(number); };
  return <main className="account-page"><PageTitle title="Sipariş takibi" /><form className="tracking-form" onSubmit={(e) => void submit(e)}><input required placeholder="Sipariş numarası" value={number} onChange={(e) => setNumber(e.target.value)} /><button>Ara</button></form>{error && <p className="page-error">{error}</p>}{order && <section className="tracking-result"><span>{order.orderNumber}</span><h2>{order.status}</h2><ol>{order.statusHistory.map((item, index) => <li key={`${item.changedAt}-${index}`}><i /><div><b>{item.toStatus}</b><small>{new Date(item.changedAt).toLocaleString('tr-TR')}</small>{item.note && <p>{item.note}</p>}</div></li>)}</ol></section>}</main>;
}
