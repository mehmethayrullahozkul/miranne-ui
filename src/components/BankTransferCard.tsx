import { useEffect, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import type { BankTransferDetails } from '../models';
import { formatCurrency, formatLongDate, formatTransferAmount } from '../utils/formatters';
import { CopyButton } from './CopyButton';

export function BankTransferCard({ orderNumber, amount, dueDate }: { orderNumber: string; amount: number; dueDate: string }) {
  const { services } = useRuntime();
  const [details, setDetails] = useState<BankTransferDetails | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void services.orders.getBankTransfer().then(setDetails)
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Banka bilgileri yüklenemedi.'));
  }, [services.orders]);

  if (error) return <p className="page-error" role="alert">{error}</p>;
  if (!details) return null;

  const rows = [
    { label: 'IBAN', text: details.iban, copy: details.iban.replace(/\s/g, '') },
    { label: 'Hesap sahibi', text: details.accountHolder, copy: details.accountHolder },
    { label: 'Tutar', text: formatCurrency(amount), copy: formatTransferAmount(amount) },
    { label: 'Açıklama', text: orderNumber, copy: orderNumber },
  ];
  return (
    <section className="bank-transfer-card">
      <h2>Havale / EFT bilgileri</h2>
      <p>Tutarı {details.bankName} hesabımıza gönderin ve açıklamaya sipariş numaranızı yazın. Son ödeme günü <b>{formatLongDate(dueDate)}</b>; bu tarihe kadar ödenmeyen sipariş iptal edilebilir.</p>
      <dl>{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.text}</dd><dd><CopyButton value={row.copy} label={row.label} /></dd></div>)}</dl>
    </section>
  );
}
