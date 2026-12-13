import { useState } from 'react';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { AdminOrder, OrderEmail } from '../../models';
import { formatDateTime } from '../../utils/formatters';
import { errorText } from './adminHooks';
import { emailNeedsAttention } from './adminRules';
import { ConfirmDialog, Panel } from './adminUi';

const EMAIL_NAMES: Record<OrderEmail['type'], string> = { ORDER_RECEIVED: 'Sipariş alındı', ORDER_APPROVED: 'Ödeme onaylandı', ORDER_SHIPPED: 'Kargoya verildi', ORDER_CANCELLED: 'Sipariş iptal edildi', REFUND_REQUESTED: 'İade talebi alındı' };

function emailText({ type, status, attemptCount, nextAttemptAt, deliveredAt }: OrderEmail): string {
  const name = `"${EMAIL_NAMES[type]}" e-postası`;
  const deliveredTime = deliveredAt ? formatDateTime(deliveredAt) : '';
  if (status === 'SENT') return `${name} gönderildi. ${deliveredTime}`;
  if (status === 'CONFIRMED') return `${name} gönderilemedi, müşteriye başka yolla ulaşıldı. ${deliveredTime}`;
  if (status === 'FAILED') return `${name} gönderilemedi. Otomatik denemeler bitti.`;
  if (attemptCount === 0) return `${name} gönderiliyor.`;
  return `${name} ${attemptCount} kez denendi, henüz gönderilemedi. Sonraki deneme: ${formatDateTime(nextAttemptAt)}`;
}

/** Siparişle ilgili son e-postanın durumu. Gönderilemediyse tekrar gönderilir veya müşteriye ulaşıldığı onaylanır. */
export function OrderEmailPanel({ orderId, email, onChanged }: { orderId: string; email: OrderEmail; onChanged: (order: AdminOrder) => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const retry = async () => {
    setBusy(true);
    try { onChanged(await services.admin.retryOrderEmail(orderId)); showToast('E-posta yeniden gönderiliyor'); }
    catch (caught) { showToast(errorText(caught), { tone: 'error' }); }
    finally { setBusy(false); }
  };
  const confirm = async (note = '') => { onChanged(await services.admin.confirmOrderEmail(orderId, note)); showToast('Müşteriye ulaşıldığı kaydedildi'); };

  return (
    <Panel title="Müşteri e-postası">
      <p>{emailText(email)}</p>
      {email.confirmationNote && <p className="admin-note">Not: {email.confirmationNote}</p>}
      {emailNeedsAttention(email) && (
        <div className="admin-actions">
          <PrimaryButton fullWidth={false} disabled={busy} onClick={() => void retry()}>Tekrar gönder</PrimaryButton>
          <button type="button" className="text-link" disabled={busy} onClick={() => setConfirming(true)}>Müşteriye ulaşıldı</button>
        </div>
      )}
      {confirming && (
        <ConfirmDialog
          request={{ title: 'Müşteriye ulaşıldı mı?', text: 'E-postadaki bilgileri müşteriye başka yolla ilettiyseniz onaylayın. E-posta artık gönderilmez ve sipariş ilerletilebilir.', actionLabel: 'Onayla', noteLabel: 'Nasıl ulaşıldı? (zorunlu)', noteRequired: true, onConfirm: confirm }}
          onClose={() => setConfirming(false)}
        />
      )}
    </Panel>
  );
}
