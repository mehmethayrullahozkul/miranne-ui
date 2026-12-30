import { useEffect, useState } from 'react';
import { EMAIL_CODE } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { FormField } from './FormField';

/** `sentAt`: son kodun gönderildiği an (Date.now()); süre sayacı ve yeniden gönderme bu andan sayılır. */
interface EmailCodeFieldProps { id: string; email: string; sentAt: number; code: string; error?: string; resending: boolean; onCodeChange: (code: string) => void; onResend: () => void }

/** E-postaya gönderilen 6 haneli kodun alanı: kalan süreyi gösterir, 1 dakika sonra yeni kod istenebilir. */
export function EmailCodeField({ id, email, sentAt, code, error, resending, onCodeChange, onResend }: EmailCodeFieldProps) {
  const { data } = useApp();
  const now = useSecondTicker();
  if (!data) return null;
  const copy = data.content.auth;
  const elapsedSeconds = Math.floor((now - sentAt) / 1000);
  const validSeconds = EMAIL_CODE.validSeconds - elapsedSeconds;
  const resendSeconds = EMAIL_CODE.resendAfterSeconds - elapsedSeconds;
  return (
    <div className="email-code">
      <p><b>{email}</b> {copy.codeSentTo}</p>
      <FormField required id={id} label={copy.verificationCode} inputMode="numeric" autoComplete="one-time-code" maxLength={EMAIL_CODE.length} value={code} error={error}
        hint={validSeconds > 0 ? `${copy.codeTimeLeft} ${formatSeconds(validSeconds)}` : copy.codeExpired}
        onChange={(event) => onCodeChange(event.target.value.replace(/\D/g, ''))} />
      {resendSeconds > 0
        ? <p className="field-hint">{copy.resendIn} {formatSeconds(resendSeconds)}</p>
        : <button className="text-link auth-resend" type="button" disabled={resending} onClick={onResend}>{copy.resendAction}</button>}
    </div>
  );
}

export function isCompleteCode(code: string): boolean {
  return new RegExp(`^\\d{${EMAIL_CODE.length}}$`).test(code);
}

function useSecondTicker(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
