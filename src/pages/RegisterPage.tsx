import { useState, type FormEvent } from 'react';
import { FormField, PhoneField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import { hasErrors, registerRules, validate, type FieldErrors } from '../utils/validation';

export function RegisterPage() {
  const { data, registerUser } = useApp();
  const showToast = useToast();
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', passwordConfirmation: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;
  const update = (key: keyof typeof values, value: string) => { setValues((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = validate(values, registerRules);
    if (values.password !== values.passwordConfirmation) nextErrors.passwordConfirmation = copy.passwordMismatch;
    setErrors(nextErrors); setSubmitError('');
    if (hasErrors(nextErrors)) return;
    setSubmitting(true);
    try { await registerUser(values); showToast(copy.registered); }
    catch (caught) { setSubmitError(caught instanceof Error ? caught.message : 'Hesap oluşturulamadı.'); }
    finally { setSubmitting(false); }
  };

  return (
    <main className="auth-page"><section className="auth-card"><h1>{copy.createAccount}</h1><p>{copy.registerSubtitle}</p>{submitError && <p className="page-error" role="alert">{submitError}</p>}<form onSubmit={submit} noValidate>
      <FormField id="first-name" autoComplete="given-name" label={copy.firstName} value={values.firstName} error={errors.firstName} onChange={(e) => update('firstName', e.target.value)} />
      <FormField id="last-name" autoComplete="family-name" label={copy.lastName} value={values.lastName} error={errors.lastName} onChange={(e) => update('lastName', e.target.value)} />
      <FormField id="register-email" type="email" autoComplete="email" label={copy.email} value={values.email} error={errors.email} onChange={(e) => update('email', e.target.value)} />
      <PhoneField id="register-phone" label={copy.phone} value={values.phone} error={errors.phone} onValueChange={(value) => update('phone', value)} />
      <FormField id="register-password" type="password" autoComplete="new-password" label={copy.password} value={values.password} error={errors.password} onChange={(e) => update('password', e.target.value)} />
      <FormField id="register-password-confirmation" type="password" autoComplete="new-password" label={copy.passwordConfirmation} value={values.passwordConfirmation} error={errors.passwordConfirmation} onChange={(e) => update('passwordConfirmation', e.target.value)} />
      <PrimaryButton disabled={submitting}>{copy.createAccount}</PrimaryButton>
    </form></section></main>
  );
}
