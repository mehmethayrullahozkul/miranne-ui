import { useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { content } from '../content/storefrontContent';
import type { OwnReview as OwnReviewData } from '../models';
import { Badge } from './Badge';
import { PrimaryButton } from './PrimaryButton';
import { Stars } from './Stars';

const copy = content.reviews;
const STATUS: Record<OwnReviewData['status'], { label: string; tone?: 'low' | 'success' }> = {
  PENDING: { label: copy.pending, tone: 'low' },
  APPROVED: { label: copy.approved, tone: 'success' },
  REJECTED: { label: copy.rejected },
};

/** Müşterinin yorumu ve durumu. Yorum düzenlenmez; silinip yeniden yazılır. */
export function OwnReview({ review, onDeleted }: { review: OwnReviewData; onDeleted: () => void }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { label, tone } = STATUS[review.status];

  const remove = async () => {
    setDeleting(true);
    try {
      await services.reviews.remove(review.id);
      showToast(copy.deleted);
      onDeleted();
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : copy.deleteError, { tone: 'error' });
      setDeleting(false);
    }
  };

  return (
    <div className="own-review">
      <h3>{copy.ownTitle} <Badge tone={tone}>{label}</Badge></h3>
      <Stars rating={review.rating} />
      <p>{review.comment}</p>
      {review.status === 'PENDING' && <p className="review-note">{copy.pendingHint}</p>}
      {review.status === 'REJECTED' && <p className="review-note">{copy.rejectionReason}: {review.rejectionReason}</p>}
      {asking
        ? <div className="account-form-actions" role="group" aria-label={copy.deleteQuestion}><span>{copy.deleteQuestion}</span><PrimaryButton type="button" fullWidth={false} disabled={deleting} onClick={() => void remove()}>{copy.confirmDelete}</PrimaryButton><PrimaryButton type="button" variant="secondary" fullWidth={false} autoFocus disabled={deleting} onClick={() => setAsking(false)}>{copy.cancel}</PrimaryButton></div>
        : <button type="button" className="text-link danger" onClick={() => setAsking(true)}>{copy.delete}</button>}
    </div>
  );
}
