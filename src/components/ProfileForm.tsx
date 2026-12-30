import { useState, type FormEvent } from 'react';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { User } from '../models';
import { focusFirstInvalid } from '../utils/pageFocus';
import { toApiPhone } from '../utils/phone';
import { hasErrors, profileRules, validate, type FieldErrors } from '../utils/validation';
import { FormField, PhoneField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

export function ProfileForm({ user }: { user: User }) {
  const { data, updateProfile } = useApp();
  const showToast = useToast();
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, phone: user.phone });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  if (!data) return null;
  const { auth, profile } = data.content;
  const update = (key: keyof typeof form, value: string) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(form, profileRules);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) { focusFirstInvalid(event.currentTarget); return; }
    setSaving(true);
    try {
      await updateProfile({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: toApiPhone(form.phone) });
      showToast(profile.saved);
    } catch (caught) { showToast(caught instanceof Error ? caught.message : profile.saveError, { tone: 'error' }); }
    finally { setSaving(false); }
  };

  return (
    <section className="account-form-card">
      <h2>{profile.detailsTitle}</h2>
      <form className="account-form" noValidate onSubmit={(event) => void submit(event)}>
        <FormField required id="profile-first-name" label={auth.firstName} autoComplete="given-name" value={form.firstName} error={errors.firstName} onChange={(event) => update('firstName', event.target.value)} />
        <FormField required id="profile-last-name" label={auth.lastName} autoComplete="family-name" value={form.lastName} error={errors.lastName} onChange={(event) => update('lastName', event.target.value)} />
        <PhoneField required id="profile-phone" label={auth.phone} value={form.phone} error={errors.phone} onValueChange={(phone) => update('phone', phone)} />
        <FormField id="profile-email" label={profile.emailLabel} value={user.email} readOnly />
        <PrimaryButton fullWidth={false} disabled={saving}>{profile.save}</PrimaryButton>
      </form>
    </section>
  );
}
