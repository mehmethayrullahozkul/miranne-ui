import { useEffect, useRef, useState } from 'react';
import { BeadString } from '../components/BeadString';
import { DocumentTitle } from '../components/DocumentTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { useApp } from '../hooks/useApp';

export function OAuthCallbackPage() {
  const { completeLogin, navigate } = useApp();
  const started = useRef(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void completeLogin().then((route) => { window.history.replaceState({}, '', '/'); navigate(route); }).catch((caught) => setError(caught instanceof Error ? caught.message : 'Giriş tamamlanamadı.'));
  }, [completeLogin, navigate]);
  return <main className="state-page"><DocumentTitle title={'Giriş'} />{error ? <><h1>Giriş tamamlanamadı</h1><p>{error}</p><PrimaryButton fullWidth={false} onClick={() => window.location.replace('/')}>Ana sayfaya dön</PrimaryButton></> : <><BeadString text="Miranne" threading /><p>Güvenli giriş tamamlanıyor…</p></>}</main>;
}
