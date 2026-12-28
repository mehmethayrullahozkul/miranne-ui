import { useEffect, useRef, type FormEvent } from 'react';
import { useApp } from '../hooks/useApp';
import { EmailCodeField } from './EmailCodeField';
import { PrimaryButton } from './PrimaryButton';

interface EmailCodeDialogProps { title: string; hint: string; confirmLabel: string; email: string; sentAt: number; code: string; error: string; submitting: boolean; onCodeChange: (code: string) => void; onResend: () => void; onConfirm: () => void; onClose: () => void }

/** E-postaya gönderilen kodu soran pencere. Tarayıcının kendi penceresi: odağı içeride tutar, Esc ile kapanır. */
export function EmailCodeDialog({ title, hint, confirmLabel, email, sentAt, code, error, submitting, onCodeChange, onResend, onConfirm, onClose }: EmailCodeDialogProps) {
  const { data } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  if (!data) return null;
  const confirm = (event: FormEvent) => { event.preventDefault(); onConfirm(); };
  return (
    <dialog className="code-dialog" ref={dialog} aria-labelledby="code-dialog-title" onClose={onClose}>
      <h2 id="code-dialog-title">{title}</h2>
      <p>{hint}</p>
      <form className="code-dialog-form" noValidate onSubmit={confirm}>
        <EmailCodeField id="email-code" email={email} sentAt={sentAt} code={code} error={error} resending={submitting} onCodeChange={onCodeChange} onResend={onResend} />
        <div className="code-dialog-actions">
          <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={() => dialog.current?.close()}>{data.content.common.close}</PrimaryButton>
          <PrimaryButton fullWidth={false} disabled={submitting}>{confirmLabel}</PrimaryButton>
        </div>
      </form>
    </dialog>
  );
}
