import { useState, type FormEvent } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmailCodeField, isCompleteCode } from '../components/EmailCodeField';
import { FormField } from '../components/FormField';
import { LoginPrompt } from '../components/LoginPrompt';
import { PrimaryButton } from '../components/PrimaryButton';
import { EMAIL_VERIFIED, VERIFICATION_CODE_RESEND_TOO_SOON } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import { ApiError } from '../services/httpClient';
import { focusFirstInvalid } from '../utils/pageFocus';
import { queryOf } from '../utils/routes';
import { isValidEmail } from '../utils/validation';

/** Kayıttan sonra açılır (kod kayıtta gönderildi) ya da giriş sayfasındaki bağlantıyla (önce kod istenir). */
export function VerifyEmailPage() {
  const { services } = useRuntime();
  const { data, route, navigate } = useApp();
  const showToast = useToast();
  const [email, setEmail] = useState(() => queryOf(route).get('email') ?? '');
  const [sentAt, setSentAt] = useState<number | null>(() => (email ? Date.now() : null));
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;
  if (route === EMAIL_VERIFIED) return <LoginPrompt title={copy.verifiedTitle} text={copy.verifiedHint} />;

  const sendCode = async () => {
    setSubmitting(true); setSubmitError('');
    try { await services.auth.sendVerificationCode(email.trim()); setSentAt(Date.now()); setCode(''); showToast(copy.codeResent); }
    catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Kod gönderilemedi.');
      // Önceki kod hâlâ geçerli; kod alanı gösterilsin.
      if (caught instanceof ApiError && caught.code === VERIFICATION_CODE_RESEND_TOO_SOON && sentAt === null) setSentAt(Date.now());
    } finally { setSubmitting(false); }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sentAt === null) {
      if (!isValidEmail(email)) { setFieldError(copy.invalidEmail); focusFirstInvalid(event.currentTarget); return; }
      setFieldError('');
      await sendCode();
      return;
    }
    if (!isCompleteCode(code)) { setFieldError(copy.invalidCode); focusFirstInvalid(event.currentTarget); return; }
    setFieldError(''); setSubmitError(''); setSubmitting(true);
    try { await services.auth.verifyEmail(email.trim(), code); navigate(EMAIL_VERIFIED); }
    catch (caught) { setSubmitError(caught instanceof Error ? caught.message : 'E-posta doğrulanamadı.'); }
    finally { setSubmitting(false); }
  };

  return (
    <main className="auth-page"><section className="auth-card"><DocumentTitle title={copy.verifyTitle} />
      <h1>{copy.verifyTitle}</h1><p>{copy.verifySubtitle}</p>
      {submitError && <p className="page-error" role="alert">{submitError}</p>}
      <form onSubmit={(event) => void submit(event)} noValidate>
        {sentAt === null
          ? <FormField required id="verify-email" type="email" autoComplete="email" label={copy.email} value={email} error={fieldError} onChange={(event) => setEmail(event.target.value)} />
          : <>
            <EmailCodeField id="verify-code" email={email.trim()} sentAt={sentAt} code={code} error={fieldError} resending={submitting} onCodeChange={setCode} onResend={() => void sendCode()} />
            <button className="text-link auth-resend" type="button" onClick={() => { setSentAt(null); setCode(''); setFieldError(''); }}>{copy.changeEmail}</button>
          </>}
        <PrimaryButton disabled={submitting}>{sentAt === null ? copy.sendCodeAction : copy.verifyAction}</PrimaryButton>
      </form>
    </section></main>
  );
}
