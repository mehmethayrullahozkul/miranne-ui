import { useCallback, useEffect, useRef, useState } from 'react';
import { AddressForm } from '../components/AddressForm';
import { Badge } from '../components/Badge';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { ListSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { Address } from '../models';

export function AddressesPage() {
  const { services } = useRuntime();
  const { user, navigate } = useApp();
  const showToast = useToast();
  const formCard = useRef<HTMLElement>(null);
  const formTitle = useRef<HTMLHeadingElement>(null);
  const [items, setItems] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | null>(null);
  /** Her yeni kayıttan sonra form boş açılsın diye değişir. */
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!user) return;
    try { setItems(await services.profile.getAddresses()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Adresler yüklenemedi.'); }
  }, [services, user]);
  useEffect(() => { void load(); }, [load]);

  if (!user) return <AccountGate title="Adreslerim" text="Adresleriniz hesabınızda saklanır." onLogin={() => navigate(ROUTES.LOGIN)} />;

  const reset = () => { setEditing(null); setFormKey((current) => current + 1); };
  const run = async (action: () => Promise<unknown>, message: string) => {
    try { await action(); showToast(message); await load(); }
    catch (caught) { showToast(caught instanceof Error ? caught.message : 'İşlem tamamlanamadı.', { tone: 'error' }); }
  };
  const edit = (address: Address) => { setEditing(address); setFormKey((current) => current + 1); formCard.current?.scrollIntoView({ block: 'start' }); formTitle.current?.focus({ preventScroll: true }); };
  const remove = (id: string) => run(async () => { await services.profile.deleteAddress(id); if (editing?.id === id) reset(); }, 'Adres silindi');

  return (
    <main className="account-page">
      <PageTitle title="Adreslerim" subtitle={items ? `${items.length} kayıtlı adres` : undefined} />
      {error && <p className="page-error" role="alert">{error}</p>}
      {!items && !error && <ListSkeleton count={1} label="Adresler yükleniyor" />}
      {items && items.length > 0 && (
        <section className="address-grid">
          {items.map((item) => (
            <article className="address-card" key={item.id}>
              <div>
                <header><h2>{item.title}</h2>{item.isDefault && <Badge tone="primary">Varsayılan</Badge>}</header>
                <p><b>{item.fullName}</b><br />{item.addressLine}<br />{[item.neighborhood, `${item.district}/${item.city}`].filter(Boolean).join(', ')}<br />{item.phone}</p>
              </div>
              <footer>
                <button className="text-link" onClick={() => edit(item)}>Düzenle</button>
                {!item.isDefault && <button className="text-link" onClick={() => void run(() => services.profile.setDefaultAddress(item.id), 'Varsayılan adres değişti')}>Varsayılan yap</button>}
                <button className="text-link danger" onClick={() => void remove(item.id)}>Sil</button>
              </footer>
            </article>
          ))}
        </section>
      )}
      <section className="account-form-card" ref={formCard}>
        <h2 ref={formTitle} tabIndex={-1}>{editing ? 'Adresi düzenle' : 'Yeni adres ekle'}</h2>
        <AddressForm key={formKey} address={editing ?? undefined} onSaved={async () => { reset(); await load(); }} onCancel={editing ? reset : undefined} />
      </section>
    </main>
  );
}
