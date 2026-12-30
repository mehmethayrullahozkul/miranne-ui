import { useEffect, useState, type FormEvent } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmailCodeDialog } from '../components/EmailCodeDialog';
import { isCompleteCode } from '../components/EmailCodeField';
import { FormField, PasswordField, PhoneField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { PrivacyNote } from '../components/PrivacyNote';
import { EMAIL_VERIFIED } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import { focusFirstInvalid } from '../utils/pageFocus';
import { hasErrors, registerRules, validate, type FieldErrors } from '../utils/validation';

export function RegisterPage() {
  const { services } = useRuntime();
  const { data, registerUser, navigate } = useApp();
  const showToast = useToast();
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', passwordConfirmation: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  /** Kaydı tamamlanan hesabın e-postası ve kodun gönderildiği an; kod girilene kadar form yerine doğrulama gösterilir. */
  const [pending, setPending] = useState<{ email: string; sentAt: number } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  /** Bağlantıyla gösterilen KVKK metninin sürümü; hesapla birlikte kaydedilir. */
  const [privacyVersion, setPrivacyVersion] = useState<number | null>(null);
  useEffect(() => {
    // Yüklenemezse form kullanılabilir kalır; sürüm gönderirken yeniden istenir.
    services.store.getLegalText('PRIVACY').then((text) => setPrivacyVersion(text.version)).catch(() => undefined);
  }, [services.store]);
  if (!data) return null;
  const copy = data.content.auth;
  const update = (key: keyof typeof values, value: string) => { setValues((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = validate(values, registerRules);
    if (values.password !== values.passwordConfirmation) nextErrors.passwordConfirmation = copy.passwordMismatch;
    setErrors(nextErrors); setSubmitError('');
    if (hasErrors(nextErrors)) { focusFirstInvalid(event.currentTarget); return; }
    setSubmitting(true);
    try {
      await registerUser({ ...values, privacyVersion: privacyVersion ?? (await services.store.getLegalText('PRIVACY')).version });
      showToast(copy.registered);
      setPending({ email: values.email.trim(), sentAt: Date.now() }); setCode(''); setCodeError(''); setDialogOpen(true);
    } catch (caught) { setSubmitError(caught instanceof Error ? caught.message : 'Hesap oluşturulamadı.'); }
    finally { setSubmitting(false); }
  };

  const verify = async (email: string) => {
    if (!isCompleteCode(code)) { setCodeError(copy.invalidCode); return; }
    setSubmitting(true); setCodeError('');
    try { await services.auth.verifyEmail(email, code); navigate(EMAIL_VERIFIED); }
    catch (caught) { setCodeError(caught instanceof Error ? caught.message : 'E-posta doğrulanamadı.'); }
    finally { setSubmitting(false); }
  };

  const resend = async (email: string) => {
    setSubmitting(true); setCodeError('');
    try { await services.auth.sendVerificationCode(email); setPending({ email, sentAt: Date.now() }); setCode(''); showToast(copy.codeResent); }
    catch (caught) { setCodeError(caught instanceof Error ? caught.message : 'Kod gönderilemedi.'); }
    finally { setSubmitting(false); }
  };

  if (pending) return (
    <main className="auth-page"><section className="auth-card">
      <DocumentTitle title={copy.verifyTitle} /><h1>{copy.verifyTitle}</h1><p>{copy.registered}</p>
      <PrimaryButton type="button" onClick={() => setDialogOpen(true)}>{copy.verifyAction}</PrimaryButton>
      {dialogOpen && <EmailCodeDialog title={copy.verifyTitle} hint={copy.verifySubtitle} confirmLabel={copy.verifyAction} email={pending.email} sentAt={pending.sentAt} code={code} error={codeError} submitting={submitting} onCodeChange={(value) => { setCode(value); setCodeError(''); }} onResend={() => void resend(pending.email)} onConfirm={() => void verify(pending.email)} onClose={() => setDialogOpen(false)} />}
    </section></main>
  );

  return (
    <main className="auth-page"><section className="auth-card"><h1>{copy.createAccount}</h1><DocumentTitle title={copy.createAccount} /><p>{copy.registerSubtitle}</p>{submitError && <p className="page-error" role="alert">{submitError}</p>}<form onSubmit={submit} noValidate>
      <FormField required id="first-name" autoComplete="given-name" label={copy.firstName} value={values.firstName} error={errors.firstName} onChange={(e) => update('firstName', e.target.value)} />
      <FormField required id="last-name" autoComplete="family-name" label={copy.lastName} value={values.lastName} error={errors.lastName} onChange={(e) => update('lastName', e.target.value)} />
      <FormField required id="register-email" type="email" autoComplete="email" label={copy.email} value={values.email} error={errors.email} onChange={(e) => update('email', e.target.value)} />
      <PhoneField required id="register-phone" label={copy.phone} value={values.phone} error={errors.phone} onValueChange={(value) => update('phone', value)} />
      <PasswordField required id="register-password" hint={copy.passwordRule} autoComplete="new-password" label={copy.password} value={values.password} error={errors.password} onChange={(e) => update('password', e.target.value)} />
      <PasswordField required id="register-password-confirmation" autoComplete="new-password" label={copy.passwordConfirmation} value={values.passwordConfirmation} error={errors.passwordConfirmation} onChange={(e) => update('passwordConfirmation', e.target.value)} />
      <PrivacyNote />
      <PrimaryButton disabled={submitting}>{copy.createAccount}</PrimaryButton>
    </form></section></main>
  );
}
