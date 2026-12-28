/** Mağazanın renk teması; admin paneli her zaman mavidir. Mavi tema için 'blue' yazın. */
export const STORE_THEME: StoreTheme = 'pink-purple';
export type StoreTheme = 'blue' | 'pink-purple';

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  SEARCH: '/search',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  RESET_SUCCESS: '/reset-success',
  VERIFY_EMAIL: '/verify-email',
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

/** E-posta doğrulama kodu: süresi ve yeni kod isteme aralığı backend'deki değerlerle aynıdır. */
export const EMAIL_CODE = { length: 6, validSeconds: 180, resendAfterSeconds: 60 } as const;

/** Siparişle gönderilen kargo ücreti güncel değil (backend'deki ErrorResponse kodu). */
export const SHIPPING_COST_CHANGED = 1036;
/** Misafir siparişinin e-postası kayıtlı bir hesaba ait; sipariş giriş yapılarak verilir (backend'deki ErrorResponse kodu). */
export const GUEST_EMAIL_HAS_ACCOUNT = 1037;

/** Önceki doğrulama kodunun üzerinden 1 dakika geçmedi; önceki kod hâlâ geçerli (backend'deki ErrorResponse kodu). */
export const VERIFICATION_CODE_RESEND_TOO_SOON = 1007;

/** Doğrulama kodu hatalı, süresi dolmuş ya da kullanılmış (backend'deki ErrorResponse kodu). */
export const INVALID_VERIFICATION_CODE = 1006;
/** Yasal metinlerde güncel kargo ücreti yazısının geleceği yer. */
export const SHIPPING_TEXT_PLACEHOLDER = '{kargoUcreti}';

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
