import { useRef, useState, type FormEvent } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { Address, AddressInput } from '../models';
import { focusFirstInvalid } from '../utils/pageFocus';
import { toApiPhone } from '../utils/phone';
import { hasErrors, savedAddressRules, validate, type FieldErrors } from '../utils/validation';
import { CityDistrictFields } from './CityDistrictFields';
import { CheckboxField, FormField, PhoneField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

type AddressField = Exclude<keyof AddressInput, 'isDefault'>;
const EMPTY_ADDRESS: AddressInput = { title: '', fullName: '', phone: '', city: '', district: '', neighborhood: '', addressLine: '', postalCode: '', isDefault: false };

interface AddressFormProps { address?: Address; onSaved: (address: Address) => void | Promise<void>; onCancel?: () => void }

/** Hesaba adres ekler; `address` verilirse onu düzenler. Yeni adreste alıcı, hesabın sahibi olarak gelir. */
export function AddressForm({ address, onSaved, onCancel }: AddressFormProps) {
  const { services: { profile } } = useRuntime();
  const { user } = useApp();
  const showToast = useToast();
  const formElement = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<AddressInput>(() => address ?? { ...EMPTY_ADDRESS, fullName: user ? `${user.firstName} ${user.lastName}` : '', phone: user?.phone ?? '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const update = (changes: Partial<AddressInput>) => {
    setForm((current) => ({ ...current, ...changes }));
    setErrors((current) => ({ ...current, ...Object.fromEntries(Object.keys(changes).map((key) => [key, undefined])) }));
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const input: AddressInput = {
      title: form.title, fullName: form.fullName, phone: toApiPhone(form.phone), city: form.city, district: form.district,
      neighborhood: form.neighborhood, addressLine: form.addressLine, postalCode: form.postalCode, isDefault: form.isDefault,
    };
    const nextErrors = validate({ ...form, neighborhood: form.neighborhood ?? '', postalCode: form.postalCode ?? '' }, savedAddressRules);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      focusFirstInvalid(formElement.current);
      return;
    }
    setSaving(true);
    try {
      const saved = address ? await profile.updateAddress(address.id, input) : await profile.addAddress(input);
      showToast(address ? 'Adres güncellendi' : 'Adres kaydedildi');
      await onSaved(saved);
    } catch (caught) { showToast(caught instanceof Error ? caught.message : 'Adres kaydedilemedi.', { tone: 'error' }); }
    finally { setSaving(false); }
  };
  const field = (key: AddressField, label: string, required: boolean, autoComplete?: string) => (
    <FormField required={required} id={`address-${key}`} label={label} autoComplete={autoComplete} value={form[key] ?? ''} error={errors[key]} onChange={(event) => update({ [key]: event.target.value })} />
  );

  return (
    <form className="account-form" ref={formElement} noValidate onSubmit={(event) => void submit(event)}>
      {field('title', 'Adres başlığı', true)}
      {field('fullName', 'Alıcı adı soyadı', true, 'name')}
      <PhoneField required id="address-phone" label="Telefon" value={form.phone} error={errors.phone} onValueChange={(phone) => update({ phone })} />
      <CityDistrictFields idPrefix="address" city={form.city} district={form.district} cityError={errors.city} districtError={errors.district} onChange={update} />
      {field('neighborhood', 'Mahalle (isteğe bağlı)', false)}
      {field('addressLine', 'Açık adres', true, 'street-address')}
      {field('postalCode', 'Posta kodu (isteğe bağlı)', false, 'postal-code')}
      <CheckboxField label="Varsayılan adresim olsun" checked={form.isDefault} onChange={(isDefault) => update({ isDefault })} />
      <div className="account-form-actions wide">
        <PrimaryButton fullWidth={false} disabled={saving}>{address ? 'Değişiklikleri kaydet' : 'Adresi kaydet'}</PrimaryButton>
        {onCancel && <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={onCancel}>Vazgeç</PrimaryButton>}
      </div>
    </form>
  );
}
