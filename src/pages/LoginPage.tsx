import { useState } from 'react';
import { DocumentTitle } from '../components/DocumentTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { PASSWORD_CHANGED_LOGIN, ROUTES } from '../constants/app';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';

export function LoginPage() {
  const { data, route, loginUser, navigate } = useApp();
  const showToast = useToast();
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;

  const submit = async () => { setSubmitting(true); try { await loginUser(ROUTES.PROFILE); } catch (caught) { showToast(caught instanceof Error ? caught.message : data.content.checkout.loginError, { tone: 'error' }); } finally { setSubmitting(false); } };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <DocumentTitle title={copy.loginTitle} /><h1>{copy.loginTitle}</h1><p>{copy.loginSubtitle}</p>
        {route === PASSWORD_CHANGED_LOGIN && <p className="page-notice" role="status">{data.content.profile.passwordChanged}</p>}
        <div className="oauth-login-actions">
          <PrimaryButton disabled={submitting} onClick={() => void submit()}>{copy.loginAction}</PrimaryButton>
          <small>{copy.loginRedirect}</small>
          <button className="text-link auth-forgot" type="button" onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}>{copy.forgotPassword}</button>
        </div>
      </section>
      <section className="register-teaser"><h2>{copy.registerTitle}</h2><p>{copy.registerSubtitle}</p><PrimaryButton variant="secondary" fullWidth={false} onClick={() => navigate(ROUTES.REGISTER)}>{copy.createAccount}</PrimaryButton></section>
    </main>
  );
}
