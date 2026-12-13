export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  SEARCH: '/search',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  RESET_SUCCESS: '/reset-success',
  CART: '/cart',
  PROFILE: '/profile',
  FAVORITES: '/favorites',
  ADDRESSES: '/addresses',
  ORDERS: '/orders',
  COUPONS: '/coupons',
  TRACK_ORDER: '/track-order',
  CHECKOUT: '/checkout',
  CONTACT: '/contact',
} as const;

export const APP_CONFIG = {
  toastDurationMs: 5000,
} as const;

/** Ana sayfada gösterilen öne çıkan ürün sayısı. */
export const FEATURED_LIMIT = 8;
export const PRODUCTS_PER_PAGE = 24;
/** Backend'deki arama sınırıyla aynıdır. */
export const MAX_KEYWORD_LENGTH = 100;

export const PRODUCT_DETAIL_PREFIX = '/product/';
export const LEGAL_PREFIX = '/legal/';

export const LEGAL_SLUGS = {
  RETURNS: 'teslimat-ve-iade',
  DISTANCE_SALES: 'mesafeli-satis-sozlesmesi',
  PRIVACY: 'kvkk',
} as const;

export const ORDER_STATUS = {
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
} as const;

/** Backend'deki ErrorResponse kodları. */
export const API_ERROR = {
  INVALID_CURRENT_PASSWORD: 1005,
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: 'Ödeme onayı bekliyor',
  APPROVED: 'Onaylandı',
  PREPARING: 'Hazırlanıyor',
  SHIPPED: 'Kargoya verildi',
  DELIVERED: 'Teslim edildi',
  CANCELLED: 'İptal edildi',
  REFUND_REQUESTED: 'İade talep edildi',
  REFUNDED: 'İade edildi',
};

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}
