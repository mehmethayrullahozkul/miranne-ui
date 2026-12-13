import { useState, type FormEvent } from 'react';
import { API_ERROR } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import { ApiError } from '../services/httpClient';
import { changePasswordRules, hasErrors, validate, type FieldErrors } from '../utils/validation';
import { FormField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

const EMPTY = { current: '', password: '', confirmation: '' };

export function PasswordForm({ email }: { email: string }) {
  const { services } = useRuntime();
  const { data } = useApp();
  const showToast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  if (!data) return null;
  const { auth, profile } = data.content;
  const update = (key: keyof typeof EMPTY, value: string) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = validate({ current: form.current, password: form.password }, changePasswordRules);
    if (form.password !== form.confirmation) nextErrors.confirmation = auth.passwordMismatch;
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    setSaving(true);
    try {
      await services.auth.changePassword(form.current, form.password);
      setForm(EMPTY);
      showToast(profile.passwordChanged);
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === API_ERROR.INVALID_CURRENT_PASSWORD) setErrors({ current: caught.message });
      else showToast(caught instanceof Error ? caught.message : profile.passwordError, { tone: 'error' });
    } finally { setSaving(false); }
  };

  return (
    <section className="account-form-card">
      <h2>{profile.passwordTitle}</h2>
      <form className="account-form password-form" noValidate onSubmit={(event) => void submit(event)}>
        {/* Şifre yöneticisinin yeni şifreyi doğru hesaba kaydetmesi için. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <FormField id="current-password" type="password" label={profile.currentPassword} autoComplete="current-password" value={form.current} error={errors.current} onChange={(event) => update('current', event.target.value)} />
        <FormField id="new-password" type="password" label={auth.newPassword} autoComplete="new-password" value={form.password} error={errors.password} onChange={(event) => update('password', event.target.value)} />
        <FormField id="new-password-confirmation" type="password" label={profile.newPasswordConfirmation} autoComplete="new-password" value={form.confirmation} error={errors.confirmation} onChange={(event) => update('confirmation', event.target.value)} />
        <PrimaryButton fullWidth={false} disabled={saving}>{profile.changePassword}</PrimaryButton>
      </form>
    </section>
  );
}
