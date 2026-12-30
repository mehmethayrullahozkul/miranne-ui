import { useState, type FormEvent } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { hasErrors, isNonEmpty, passwordRules, validate, type FieldErrors } from '../utils/validation';

export function ResetPasswordPage() {
  const { data, navigate, submitReset } = useApp();
  const [code, setCode] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = validate({ password }, passwordRules);
    if (!isNonEmpty(code)) nextErrors.code = copy.requiredField;
    if (password !== confirmation) nextErrors.confirmation = copy.passwordMismatch;
    setErrors(nextErrors); setSubmitError('');
    if (hasErrors(nextErrors)) return;
    setSubmitting(true);
    try { await submitReset(password, code.trim()); }
    catch (caught) { setSubmitError(caught instanceof Error ? caught.message : 'Şifre güncellenemedi.'); }
    finally { setSubmitting(false); }
  };
  return (
    <main className="auth-page"><section className="auth-card"><DocumentTitle title={copy.resetTitle} />
      <h1>{copy.resetTitle}</h1><p>{copy.resetSubtitle}</p>
      {submitError && <p className="page-error" role="alert">{submitError}</p>}
      <form onSubmit={submit} noValidate>
        <FormField id="reset-code" label={copy.resetCode} autoComplete="one-time-code" value={code} error={errors.code} onChange={(e) => setCode(e.target.value)} />
        <FormField id="reset-password" type="password" label={copy.newPassword} autoComplete="new-password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <FormField id="reset-confirmation" type="password" label={copy.passwordConfirmation} autoComplete="new-password" value={confirmation} error={errors.confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        <button className="text-link auth-resend" type="button" onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}>{copy.resendCode}</button>
        <PrimaryButton disabled={submitting}>{copy.sendAction}</PrimaryButton>
      </form>
    </section></main>
  );
}
