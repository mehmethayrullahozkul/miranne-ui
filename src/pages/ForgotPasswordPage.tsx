import { useState, type FormEvent } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { useApp } from '../hooks/useApp';
import { focusFirstInvalid } from '../utils/pageFocus';
import { isValidEmail } from '../utils/validation';

export function ForgotPasswordPage() {
  const { data, requestReset } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isValidEmail(email)) { setError(copy.invalidEmail); focusFirstInvalid(event.currentTarget); return; }
    setError(''); setSubmitting(true);
    try { await requestReset(email); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'İstek gönderilemedi.'); }
    finally { setSubmitting(false); }
  };
  return <main className="auth-page"><section className="auth-card"><DocumentTitle title={copy.forgotTitle} /><h1>{copy.forgotTitle}</h1><p>{copy.forgotSubtitle}</p><form onSubmit={submit} noValidate><FormField required id="forgot-email" type="email" autoComplete="email" label={copy.email} value={email} error={error} onChange={(event) => setEmail(event.target.value)} /><PrimaryButton disabled={submitting}>{copy.resetAction}</PrimaryButton></form></section></main>;
}
