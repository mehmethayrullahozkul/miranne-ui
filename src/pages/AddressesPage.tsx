import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { Address, AddressInput } from '../models';
import { ROUTES } from '../constants/app';
import { AccountGate, PageTitle } from './FavoritesPage';

const emptyAddress: AddressInput = { title: '', fullName: '', phone: '', city: '', district: '', neighborhood: '', addressLine: '', postalCode: '', isDefault: false };

export function AddressesPage() {
  const { services } = useRuntime(); const { user, navigate } = useApp(); const [items, setItems] = useState<Address[]>([]); const [form, setForm] = useState<AddressInput>(emptyAddress); const [editing, setEditing] = useState<string | null>(null); const [error, setError] = useState('');
  const load = useCallback(async () => { if (!user) return; try { setItems(await services.profile.getAddresses()); } catch (e) { setError(e instanceof Error ? e.message : 'Adresler yüklenemedi.'); } }, [services, user]);
  useEffect(() => { void load(); }, [load]);
  if (!user) return <AccountGate text="Adreslerinizi yönetmek için giriş yapın." onLogin={() => navigate(ROUTES.LOGIN)} />;
  const submit = async (event: FormEvent) => { event.preventDefault(); if (editing) await services.profile.updateAddress(editing, form); else await services.profile.addAddress(form); setForm(emptyAddress); setEditing(null); await load(); };
  const edit = (item: Address) => { const { id, ...input } = item; setEditing(id); setForm(input); };
  return <main className="account-page"><PageTitle title="Adreslerim" subtitle={`${items.length} kayıtlı adres`} />{error && <p className="page-error">{error}</p>}<section className="address-grid">{items.map((item) => <article className={item.isDefault ? 'address-card default' : 'address-card'} key={item.id}><div><span>{item.title}{item.isDefault && <i>Varsayılan</i>}</span><h2>{item.fullName}</h2><p>{item.addressLine}<br />{item.neighborhood} {item.district}/{item.city}</p><small>{item.phone}</small></div><footer><button onClick={() => edit(item)}>Düzenle</button>{!item.isDefault && <button onClick={() => void services.profile.setDefaultAddress(item.id).then(load)}>Varsayılan yap</button>}<button className="danger-link" onClick={() => void services.profile.deleteAddress(item.id).then(load)}>Sil</button></footer></article>)}</section><section className="account-form-card"><h2>{editing ? 'Adresi düzenle' : 'Yeni adres'}</h2><form className="account-form" onSubmit={(e) => void submit(e)}>{(['title', 'fullName', 'phone', 'city', 'district', 'neighborhood', 'addressLine', 'postalCode'] as const).map((key) => <label key={key}><span>{addressLabels[key]}</span><input required={!['neighborhood', 'postalCode'].includes(key)} value={form[key] as string} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}<label className="checkbox-field"><input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />Varsayılan adres</label><button className="account-submit">{editing ? 'Güncelle' : 'Adresi kaydet'}</button></form></section></main>;
}
const addressLabels: Record<Exclude<keyof AddressInput, 'isDefault'>, string> = { title: 'Adres başlığı', fullName: 'Alıcı adı soyadı', phone: 'Telefon', city: 'Şehir', district: 'İlçe', neighborhood: 'Mahalle', addressLine: 'Açık adres', postalCode: 'Posta kodu' };
