/** Backend'deki sınırla aynıdır. */
export const MAX_SLUG_LENGTH = 150;

/** "Gümüş Zincir Kolye" → "gumus-zincir-kolye" */
export function slugify(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    // ş, ğ, ü, â gibi harfler sade harf ve işarete ayrılır, işaret atılır; ı ayrılmadığı için ayrıca çevrilir.
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-/, '')
    .slice(0, MAX_SLUG_LENGTH).replace(/-$/, '');
}
