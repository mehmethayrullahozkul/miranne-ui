import { useCallback, useEffect, useRef, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import { content } from '../content/storefrontContent';
import { useApp } from '../hooks/useApp';
import { useLogin } from '../hooks/useLogin';
import type { CustomerReview, ProductReviews as ProductReviewsData } from '../models';
import { formatLongDate } from '../utils/formatters';
import { OwnReview } from './OwnReview';
import { Pagination } from './Pagination';
import { ReviewForm } from './ReviewForm';
import { Stars } from './Stars';

const PAGE_SIZE = 5;
const copy = content.reviews;

/** Ürünün onaylanmış yorumları ve müşterinin kendi yorumu. */
export function ProductReviews({ productId }: { productId: string }) {
  const { services } = useRuntime();
  const { user } = useApp();
  const login = useLogin();
  const [page, setPage] = useState(0);
  const [published, setPublished] = useState<ProductReviewsData>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [own, setOwn] = useState<CustomerReview>();
  const userId = user?.id;
  const latest = useRef(0);

  const loadPublished = useCallback(async () => {
    const run = ++latest.current;
    try {
      const loaded = await services.reviews.list(productId, page, PAGE_SIZE);
      if (run === latest.current) { setPublished(loaded); setLoadFailed(false); }
    } catch { if (run === latest.current) setLoadFailed(true); }
  }, [page, productId, services.reviews]);
  useEffect(() => { void loadPublished(); return () => { latest.current += 1; }; }, [loadPublished]);

  useEffect(() => {
    setOwn(undefined);
    if (!userId) return;
    let active = true;
    // Yüklenemezse yalnızca yorum yazma bölümü görünmez.
    services.reviews.getOwn(productId).then((loaded) => { if (active) setOwn(loaded); }).catch(() => undefined);
    return () => { active = false; };
  }, [productId, services.reviews, userId]);

  const deleted = () => {
    setOwn({ canReview: true });
    // Yayındaki yorum silinince sayfa sayısı azalabilir.
    if (page > 0) setPage(0); else void loadPublished();
  };
  const reviews = published?.reviews;

  return (
    <section className="product-reviews" aria-labelledby="reviews-title">
      <div className="section-heading">
        <h2 id="reviews-title">{copy.title}</h2>
        {published && reviews && reviews.totalElements > 0 && <p className="review-average"><Stars rating={published.averageRating} /><b aria-hidden="true">{published.averageRating.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}</b><span>{reviews.totalElements} {copy.countSuffix}</span></p>}
      </div>
      {own?.review && <OwnReview review={own.review} onDeleted={deleted} />}
      {own?.canReview && user && <ReviewForm productId={productId} user={user} onSaved={(review) => setOwn({ canReview: false, review })} />}
      {loadFailed && <p role="alert">{copy.loadError}</p>}
      {reviews?.totalElements === 0 && <p className="review-note">{copy.empty}</p>}
      {reviews && reviews.content.length > 0 && (
        <ul className="review-list">
          {reviews.content.map((review) => (
            <li key={review.id}>
              <header><Stars rating={review.rating} /><b>{review.authorName}</b><time dateTime={review.createdAt}>{formatLongDate(review.createdAt)}</time></header>
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
      {reviews && <Pagination page={reviews.page} totalPages={reviews.totalPages} onOpen={setPage} />}
      <p className="review-note">{copy.rule} {!user && <button type="button" className="text-link" onClick={login}>{copy.login}</button>}</p>
    </section>
  );
}
