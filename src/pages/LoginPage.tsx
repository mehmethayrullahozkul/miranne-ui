import { useState } from 'react';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function LoginPage() {
  const { data, loginUser, navigate } = useApp();
  const [submitting, setSubmitting] = useState(false);
  if (!data) return null;
  const copy = data.content.auth;

  const submit = async () => { setSubmitting(true); try { await loginUser(); } finally { setSubmitting(false); } };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>{copy.loginTitle}</h1><p>{copy.loginSubtitle}</p>
        <div className="oauth-login-actions">
          <button className="text-link auth-forgot" type="button" onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}>{copy.forgotPassword}</button>
          <PrimaryButton disabled={submitting} onClick={() => void submit()}>{copy.loginAction}</PrimaryButton>
          <small>Güvenli giriş sayfasına yönlendirileceksiniz.</small>
        </div>
      </section>
      <section className="register-teaser"><h2>{copy.registerTitle}</h2><p>{copy.registerSubtitle}</p><PrimaryButton variant="secondary" fullWidth={false} onClick={() => navigate(ROUTES.REGISTER)}>{copy.createAccount}</PrimaryButton></section>
    </main>
  );
}
