import { useEffect, useState } from 'react';
import { ProductGrid } from '../components/ProductGrid';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { useRuntime } from '../context/RuntimeContext';

export function FavoritesPage() {
  const { services } = useRuntime(); const { user, navigate } = useApp();
  const [items, setItems] = useState<Product[]>([]); const [loading, setLoading] = useState(Boolean(user)); const [error, setError] = useState('');
  useEffect(() => { if (!user) return; void services.favorites.list(0, 100).then((page) => setItems(page.content)).catch((e) => setError(e instanceof Error ? e.message : 'Favoriler yüklenemedi.')).finally(() => setLoading(false)); }, [services, user]);
  if (!user) return <AccountGate text="Favorilerinizi görmek için giriş yapın." onLogin={() => navigate(ROUTES.LOGIN)} />;
  return <main className="account-page"><PageTitle title="Favorilerim" subtitle={`${items.length} ürün`} />{loading ? <p>Yükleniyor…</p> : error ? <p className="page-error">{error}</p> : <ProductGrid products={items} emptyText="Henüz favori ürününüz bulunmuyor." />}</main>;
}

export function AccountGate({ text, onLogin }: { text: string; onLogin: () => void }) {
  return <main className="account-page account-gate"><h1>Hesabım</h1><p>{text}</p><PrimaryButton onClick={onLogin}>Giriş Yap</PrimaryButton></main>;
}
export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) { return <div className="account-title"><div><span>Miranne hesabı</span><h1>{title}</h1></div>{subtitle && <small>{subtitle}</small>}</div>; }
