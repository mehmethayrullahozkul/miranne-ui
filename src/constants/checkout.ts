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
