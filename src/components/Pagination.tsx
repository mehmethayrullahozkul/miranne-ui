import { PrimaryButton, PrimaryLink } from './PrimaryButton';

/** `page` 0'dan başlar. Mağaza sayfaların adresini (`routeOf`), yönetim paneli açma işlemini (`onOpen`) verir. */
type PaginationProps = { page: number; totalPages: number } & ({ routeOf: (page: number) => string; onOpen?: never } | { onOpen: (page: number) => void; routeOf?: never });

/** Tek sayfa varsa hiçbir şey çizmez. */
export function Pagination({ page, totalPages, routeOf, onOpen }: PaginationProps) {
  if (totalPages <= 1) return null;
  const step = (target: number, label: string) => (routeOf && target >= 0 && target < totalPages
    ? <PrimaryLink variant="secondary" fullWidth={false} to={routeOf(target)}>{label}</PrimaryLink>
    : <PrimaryButton variant="secondary" fullWidth={false} disabled={target < 0 || target >= totalPages} onClick={() => onOpen?.(target)}>{label}</PrimaryButton>);
  return (
    <nav className="pagination" aria-label="Sayfalar">
      {step(page - 1, 'Önceki')}
      <span>Sayfa {page + 1} / {totalPages}</span>
      {step(page + 1, 'Sonraki')}
    </nav>
  );
}
