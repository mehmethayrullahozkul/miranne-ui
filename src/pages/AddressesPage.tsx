import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge } from '../components/Badge';
import { CheckboxField, FormField, PhoneField } from '../components/FormField';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { ListSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { Address, AddressInput } from '../models';
import { toApiPhone } from '../utils/phone';
import { hasErrors, savedAddressRules, validate, type FieldErrors } from '../utils/validation';

type AddressField = Exclude<keyof AddressInput, 'isDefault'>;
const emptyAddress: AddressInput = { title: '', fullName: '', phone: '', city: '', district: '', neighborhood: '', addressLine: '', postalCode: '', isDefault: false };
const addressFields: Array<{ key: AddressField; label: string; autoComplete?: string }> = [
  { key: 'title', label: 'Adres başlığı' }, { key: 'fullName', label: 'Alıcı adı soyadı', autoComplete: 'name' },
  { key: 'phone', label: 'Telefon' }, { key: 'city', label: 'Şehir', autoComplete: 'address-level1' },
  { key: 'district', label: 'İlçe', autoComplete: 'address-level2' }, { key: 'neighborhood', label: 'Mahalle (isteğe bağlı)' },
  { key: 'addressLine', label: 'Açık adres', autoComplete: 'street-address' }, { key: 'postalCode', label: 'Posta kodu (isteğe bağlı)', autoComplete: 'postal-code' },
];

export function AddressesPage() {
  const { services } = useRuntime();
  const { user, navigate } = useApp();
  const showToast = useToast();
  const formCard = useRef<HTMLElement>(null);
  const [items, setItems] = useState<Address[] | null>(null);
  const [form, setForm] = useState<AddressInput>(emptyAddress);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const load = useCallback(async () => {
    if (!user) return;
    try { setItems(await services.profile.getAddresses()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Adresler yüklenemedi.'); }
  }, [services, user]);
  useEffect(() => { void load(); }, [load]);

  if (!user) return <AccountGate title="Adreslerim" text="Adresleriniz hesabınızda saklanır." onLogin={() => navigate(ROUTES.LOGIN)} />;

  const reset = () => { setForm(emptyAddress); setEditing(null); setFieldErrors({}); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const { isDefault, ...fields } = form;
    const nextErrors = validate({ ...fields, neighborhood: fields.neighborhood ?? '', postalCode: fields.postalCode ?? '' }, savedAddressRules);
    setFieldErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    const input: AddressInput = { ...fields, isDefault, phone: toApiPhone(form.phone) };
    try {
      if (editing) await services.profile.updateAddress(editing, input); else await services.profile.addAddress(input);
      showToast(editing ? 'Adres güncellendi' : 'Adres kaydedildi');
      reset(); await load();
    } catch (caught) { showToast(caught instanceof Error ? caught.message : 'Adres kaydedilemedi.', { tone: 'error' }); }
  };
  const run = async (action: () => Promise<unknown>, message: string) => {
    try { await action(); showToast(message); await load(); }
    catch (caught) { showToast(caught instanceof Error ? caught.message : 'İşlem tamamlanamadı.', { tone: 'error' }); }
  };
  const update = (key: AddressField, value: string) => { setForm((current) => ({ ...current, [key]: value })); setFieldErrors((current) => ({ ...current, [key]: undefined })); };
  const edit = ({ id, ...input }: Address) => { setEditing(id); setForm(input); setFieldErrors({}); formCard.current?.scrollIntoView({ block: 'start' }); };
  const remove = (id: string) => run(async () => { await services.profile.deleteAddress(id); if (editing === id) reset(); }, 'Adres silindi');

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
        <h2>{editing ? 'Adresi düzenle' : 'Yeni adres ekle'}</h2>
        <form className="account-form" noValidate onSubmit={(event) => void submit(event)}>
          {addressFields.map(({ key, label, autoComplete }) => key === 'phone'
            ? <PhoneField key={key} id="address-phone" label={label} value={form.phone} error={fieldErrors.phone} onValueChange={(phone) => update('phone', phone)} />
            : <FormField key={key} id={`address-${key}`} label={label} autoComplete={autoComplete} value={form[key] ?? ''} error={fieldErrors[key]} onChange={(event) => update(key, event.target.value)} />)}
          <CheckboxField label="Varsayılan adresim olsun" checked={form.isDefault} onChange={(isDefault) => setForm({ ...form, isDefault })} />
          <PrimaryButton fullWidth={false}>{editing ? 'Değişiklikleri kaydet' : 'Adresi kaydet'}</PrimaryButton>
          {editing && <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={reset}>Vazgeç</PrimaryButton>}
        </form>
      </section>
    </main>
  );
}
