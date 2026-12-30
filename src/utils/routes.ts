export const pathOf = (route: string): string => route.split(/[?#]/)[0];
export const queryOf = (route: string): URLSearchParams => new URLSearchParams(route.split('#')[0].split('?')[1] ?? '');

/** `/urun/gumus-kolye` adresinden, ön ek `/urun/` ise `gumus-kolye`; adres bu ön ekle başlamıyorsa null. */
export function slugOf(route: string, prefix: string): string | null {
  const path = pathOf(route);
  return path.startsWith(prefix) ? path.slice(prefix.length) : null;
}
