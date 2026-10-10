export const CHECKOUT_STORAGE_KEYS = {
  guestDraft: 'miranne.checkout.guest-draft.v1',
  lastReceipt: 'miranne.checkout.last-receipt.v1',
} as const;

export const EMPTY_GUEST_CHECKOUT = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  title: 'Teslimat',
  city: '',
  district: '',
  neighborhood: '',
  addressLine: '',
  postalCode: '',
} as const;

export const EMPTY_CHECKOUT_PREFERENCES = {
  giftWrapping: false,
  giftNote: '',
  notes: '',
} as const;
