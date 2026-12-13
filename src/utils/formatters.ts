/** `1234.5` → `₺1.234,50`. Kuruş yalnızca varsa yazılır. */
export function formatCurrency(amount: number): string {
  const fractionDigits = Number.isInteger(Math.round(amount * 100) / 100) ? 0 : 2;
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(amount);
}

/** Banka uygulamasına yapıştırılacak tutar: `1234,50`. */
export function formatTransferAmount(amount: number): string {
  return amount.toFixed(2).replace('.', ',');
}

/** `2026-12-12` → `12 Aralık 2026`. */
export function formatLongDate(value: string): string {
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'Europe/Istanbul' }).format(new Date(value));
}

/** `12 Aralık 2026 14:30` */
export function formatDateTime(value: string): string {
  const time = new Intl.DateTimeFormat('tr-TR', { timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(value));
  return `${formatLongDate(value)} ${time}`;
}

/** Returns a normalized value suitable for case-insensitive Turkish search. */
export function normalizeSearchValue(value: string): string {
  return value.trim().toLocaleLowerCase('tr-TR');
}
