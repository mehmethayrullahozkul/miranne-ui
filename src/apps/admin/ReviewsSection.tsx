import { useState } from 'react';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Stars } from '../../components/Stars';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { AdminReview, ReviewStatus } from '../../models';
import { formatDateTime } from '../../utils/formatters';
import { errorText, useLoad } from './adminHooks';
import { adminHref, pageOf, type AdminRoute } from './adminRoute';
import { AdminHeader, ConfirmDialog, FilterSelect, Loaded, PagedList } from './adminUi';

/** Süzgeç boşken sırada bekleyen iş, onay bekleyen yorumlar görünür. */
const STATUS_OPTIONS: Array<[string, string]> = [['', 'Onay bekleyenler'], ['APPROVED', 'Yayındakiler'], ['REJECTED', 'Reddedilenler']];
const EMPTY_TEXT: Record<ReviewStatus, string> = { PENDING: 'Onay bekleyen yorum yok', APPROVED: 'Yayında yorum yok', REJECTED: 'Reddedilen yorum yok' };

export function ReviewsSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const showToast = useToast();
  const [busyId, setBusyId] = useState('');
  const [rejecting, setRejecting] = useState<AdminReview>();
  const status = (route.params.get('durum') || 'PENDING') as ReviewStatus; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchReviews({ status, page }), [page, services, status]);

  const approve = async (review: AdminReview) => {
    setBusyId(review.id);
    try { await services.admin.approveReview(review.id); showToast('Yorum yayımlandı'); await state.reload(); }
    catch (caught) { showToast(errorText(caught), { tone: 'error' }); }
    finally { setBusyId(''); }
  };
  const reject = async (id: string, reason = '') => { await services.admin.rejectReview(id, reason); showToast('Yorum reddedildi'); await state.reload(); };

  return (
    <>
      <AdminHeader title="Yorumlar" note="Yorumlar siz onaylayınca ürün sayfasında görünür." />
      <div className="admin-toolbar"><FilterSelect route={route} name="durum" label="Yorum durumu" options={STATUS_OPTIONS} /></div>
      <Loaded {...state}>
        {(result) => (
          <PagedList route={route} result={result} empty={EMPTY_TEXT[status]}>
            <table className="admin-table">
              <thead><tr><th>Ürün</th><th>Yazan</th><th>Yorum</th><th>İşlem</th></tr></thead>
              <tbody>
                {result.content.map((review) => (
                  <tr key={review.id}>
                    <td><a href={adminHref('products', review.productId)}>{review.productName}</a><small>{formatDateTime(review.createdAt)}</small></td>
                    <td data-label="Yazan" className="short">{review.authorName}</td>
                    <td data-label="Yorum"><div className="review-text"><Stars rating={review.rating} /><p>{review.comment}</p>{review.rejectionReason && <small>Ret nedeni: {review.rejectionReason}</small>}</div></td>
                    <td>
                      <div className="admin-actions">
                        {status !== 'APPROVED' && <PrimaryButton type="button" fullWidth={false} disabled={Boolean(busyId)} onClick={() => void approve(review)}>Onayla</PrimaryButton>}
                        {status !== 'REJECTED' && <button type="button" className="text-link danger" disabled={busyId === review.id} onClick={() => setRejecting(review)}>{status === 'APPROVED' ? 'Yayından kaldır' : 'Reddet'}</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PagedList>
        )}
      </Loaded>
      {rejecting && (
        <ConfirmDialog
          request={{ title: 'Yorum reddedilsin mi?', text: 'Yorum mağazada görünmez. Yazdığınız nedeni yorumu yazan müşteri görür. Yalnızca olumsuz olduğu için yorum reddetmeyin.', actionLabel: 'Reddet', danger: true, noteLabel: 'Ret nedeni (zorunlu)', noteRequired: true, onConfirm: (reason) => reject(rejecting.id, reason) }}
          onClose={() => setRejecting(undefined)}
        />
      )}
    </>
  );
}
