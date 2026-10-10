import { CHECKOUT_STORAGE_KEYS, EMPTY_CHECKOUT_PREFERENCES, EMPTY_GUEST_CHECKOUT } from '../constants/checkout';
import type { CheckoutReceipt, GuestCheckoutDraft } from '../models';

/** Reads the guest checkout draft without exposing localStorage details to UI components. */
export function loadGuestCheckoutDraft(): GuestCheckoutDraft {
  try {
    const stored = JSON.parse(localStorage.getItem(CHECKOUT_STORAGE_KEYS.guestDraft) ?? 'null') as GuestCheckoutDraft | null;
    if (stored?.details && stored.preferences) return stored;
  } catch {
    // Invalid drafts are ignored so checkout always remains usable.
  }

  return {
    details: { ...EMPTY_GUEST_CHECKOUT },
    preferences: { ...EMPTY_CHECKOUT_PREFERENCES },
    updatedAt: new Date(0).toISOString(),
  };
}

/** Persists only non-sensitive guest delivery preferences; card data is never stored. */
export function saveGuestCheckoutDraft(draft: Omit<GuestCheckoutDraft, 'updatedAt'>): void {
  localStorage.setItem(CHECKOUT_STORAGE_KEYS.guestDraft, JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }));
}

export function clearGuestCheckoutDraft(): void {
  localStorage.removeItem(CHECKOUT_STORAGE_KEYS.guestDraft);
}

/** Keeps the latest mock receipt available after a refresh or guest checkout. */
export function saveCheckoutReceipt(receipt: CheckoutReceipt): void {
  localStorage.setItem(CHECKOUT_STORAGE_KEYS.lastReceipt, JSON.stringify(receipt));
}
