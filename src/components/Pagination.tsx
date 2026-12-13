import { PrimaryButton } from './PrimaryButton';

/** `page` 0'dan başlar. Tek sayfa varsa hiçbir şey çizmez. */
export function Pagination({ page, totalPages, onOpen }: { page: number; totalPages: number; onOpen: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Sayfalar">
      <PrimaryButton variant="secondary" fullWidth={false} disabled={page === 0} onClick={() => onOpen(page - 1)}>Önceki</PrimaryButton>
      <span>Sayfa {page + 1} / {totalPages}</span>
      <PrimaryButton variant="secondary" fullWidth={false} disabled={page + 1 >= totalPages} onClick={() => onOpen(page + 1)}>Sonraki</PrimaryButton>
    </nav>
  );
}
