import type { CheckoutPreferences, GuestCheckoutDetails } from '../models';

const DRAFT_KEY = 'miranne.checkout';
const ATTEMPT_KEY = 'miranne.checkout-attempt';

/** Ödeme formunun yazılmış hâli. Yalnızca bu sekmede, sekme kapanana ya da sipariş verilene kadar durur. */
export interface CheckoutDraft {
  guest: GuestCheckoutDetails;
  preferences: CheckoutPreferences;
  addressId: string;
  guestCode: { email: string; sentAt: number } | null;
}

function read<T>(key: string): Partial<T> {
  try { return (JSON.parse(sessionStorage.getItem(key) ?? '{}') ?? {}) as Partial<T>; } catch { return {}; }
}

export const readCheckoutDraft = (): Partial<CheckoutDraft> => read<CheckoutDraft>(DRAFT_KEY);
export const saveCheckoutDraft = (draft: CheckoutDraft): void => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
export function clearCheckoutDraft(): void { sessionStorage.removeItem(DRAFT_KEY); sessionStorage.removeItem(ATTEMPT_KEY); }

/**
 * Siparişin tekrar anahtarı. Yanıt kaybolunca aynı sipariş aynı anahtarla yeniden gönderilir ve backend ikinci bir
 * sipariş açmaz. İçerik değişirse yeni anahtar üretilir.
 */
export function checkoutKeyFor(order: unknown): string {
  const fingerprint = JSON.stringify(order);
  const previous = read<{ fingerprint: string; key: string }>(ATTEMPT_KEY);
  if (previous.key && previous.fingerprint === fingerprint) return previous.key;
  const key = crypto.randomUUID();
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify({ fingerprint, key }));
  return key;
}
