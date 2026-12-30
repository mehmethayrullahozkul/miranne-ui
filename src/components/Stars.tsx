export const MAX_RATING = 5;

/** Puanı yıldızlarla gösterir; ekran okuyucu puanı metin olarak okur. */
export function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span className="stars">
      <span className="visually-hidden">{MAX_RATING} üzerinden {rating.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} puan</span>
      <span aria-hidden="true">{'★'.repeat(filled)}<i>{'★'.repeat(MAX_RATING - filled)}</i></span>
    </span>
  );
}
