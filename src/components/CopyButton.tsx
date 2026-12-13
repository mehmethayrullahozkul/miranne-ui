import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';

const FEEDBACK_MS = 2000;

/** `label` ekran okuyucuda neyin kopyalandığını söyler: "IBAN kopyala". */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const showToast = useToast();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); }
    catch { showToast(`Kopyalanamadı. ${label} bilgisini seçip elle kopyalayın.`, { tone: 'error' }); }
  };
  return (
    <button className="text-link copy-button" type="button" aria-label={copied ? `${label} kopyalandı` : `${label} kopyala`} onClick={() => void copy()}>
      <span aria-live="polite">{copied ? 'Kopyalandı' : 'Kopyala'}</span>
    </button>
  );
}
