import { useState, type FormEvent } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { FormField, PasswordField } from '../components/FormField';
import { Link } from '../components/Link';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { focusFirstInvalid } from '../utils/pageFocus';
import { hasErrors, isNonEmpty, passwordRules, validate, type FieldErrors } from '../utils/validation';

export function ResetPasswordPage() {
  const { data, submitReset } = useApp();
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
    if (hasErrors(nextErrors)) { focusFirstInvalid(event.currentTarget); return; }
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
        <FormField required id="reset-code" label={copy.resetCode} autoComplete="one-time-code" value={code} error={errors.code} onChange={(e) => setCode(e.target.value)} />
        <PasswordField required id="reset-password" hint={copy.passwordRule} label={copy.newPassword} autoComplete="new-password" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
        <PasswordField required id="reset-confirmation" label={copy.passwordConfirmation} autoComplete="new-password" value={confirmation} error={errors.confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        <Link className="text-link auth-resend" to={ROUTES.FORGOT_PASSWORD}>{copy.resendCode}</Link>
        <PrimaryButton disabled={submitting}>{copy.sendAction}</PrimaryButton>
      </form>
    </section></main>
  );
}
