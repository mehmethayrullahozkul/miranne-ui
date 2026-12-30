/** Misafir siparişinde sorulmayan, backend'in istediği adres başlığı. */
export const GUEST_ADDRESS_TITLE = 'Teslimat';

export const EMPTY_GUEST_CHECKOUT = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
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
