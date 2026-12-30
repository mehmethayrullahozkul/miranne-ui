import { useState, type FormEvent } from 'react';
import { API_ERROR } from '../constants/app';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import { ApiError } from '../services/httpClient';
import { focusFirstInvalid } from '../utils/pageFocus';
import { changePasswordRules, hasErrors, validate, type FieldErrors } from '../utils/validation';
import { PasswordField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

const EMPTY = { current: '', password: '', confirmation: '' };

export function PasswordForm({ email }: { email: string }) {
  const { data, changePassword } = useApp();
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
    if (hasErrors(nextErrors)) { focusFirstInvalid(event.currentTarget); return; }
    const formElement = event.currentTarget;
    setSaving(true);
    try {
      await changePassword(form.current, form.password);
    } catch (caught) {
      setSaving(false);
      if (caught instanceof ApiError && caught.code === API_ERROR.INVALID_CURRENT_PASSWORD) { setErrors({ current: caught.message }); focusFirstInvalid(formElement); }
      else showToast(caught instanceof Error ? caught.message : profile.passwordError, { tone: 'error' });
    }
  };

  return (
    <section className="account-form-card">
      <h2>{profile.passwordTitle}</h2>
      <p className="field-hint">{profile.passwordHint}</p>
      <form className="account-form password-form" noValidate onSubmit={(event) => void submit(event)}>
        {/* Şifre yöneticisinin yeni şifreyi doğru hesaba kaydetmesi için. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <PasswordField required id="current-password" label={profile.currentPassword} autoComplete="current-password" value={form.current} error={errors.current} onChange={(event) => update('current', event.target.value)} />
        <PasswordField required id="new-password" hint={auth.passwordRule} label={auth.newPassword} autoComplete="new-password" value={form.password} error={errors.password} onChange={(event) => update('password', event.target.value)} />
        <PasswordField required id="new-password-confirmation" label={profile.newPasswordConfirmation} autoComplete="new-password" value={form.confirmation} error={errors.confirmation} onChange={(event) => update('confirmation', event.target.value)} />
        <PrimaryButton fullWidth={false} disabled={saving}>{profile.changePassword}</PrimaryButton>
      </form>
    </section>
  );
}
