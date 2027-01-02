/**
 * Mağazanın ana rengi: düğmeler, bağlantılar ve logo. Admin paneli her zaman mavidir.
 * Seçenekler: 'blue' (mavi), 'pink-purple' (mor). Giriş sayfası, e-postalar, sekme simgesi ve bağlantı önizleme görseli buna bağlı değildir, hep mordur.
 */
export const STORE_THEME: StoreTheme = 'pink-purple';
export type StoreTheme = 'blue' | 'pink-purple';

/**
 * Mağazanın üçüncü rengi: indirim etiketi, favori kalbi, sepet sayısı, ücretsiz kargo kutusu ve menünün alt çizgisi.
 * Seçenekler: 'pink' (pembe), 'mustard' (hardal), 'coral' (mercan), 'none' (üçüncü renk yok). Renk değerleri styles/tokens.css içindedir.
 */
export const STORE_ACCENT: StoreAccent = 'none';
export type StoreAccent = 'pink' | 'mustard' | 'coral' | 'none';

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/urunler',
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
  CONTACT: '/iletisim',
} as const;
/** Şifre değişince bütün oturumlar kapanır; sayfa nedenini yazar ve girişe götürür. */
export const PASSWORD_CHANGED = `${ROUTES.RESET_SUCCESS}?password=changed`;
export const EMAIL_VERIFIED = `${ROUTES.VERIFY_EMAIL}?verified=1`;
/** Buralardan giriş yapan ziyaretçi aynı sayfaya değil, hesabına döner. */
export const AUTH_ROUTES: string[] = [ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.FORGOT_PASSWORD, ROUTES.RESET_PASSWORD, ROUTES.RESET_SUCCESS, ROUTES.VERIFY_EMAIL];

/** Hazırlanan ürünün müşteriye ulaşması için hazırlık süresine eklenen iş günü. */
export const SHIPPING_DAYS = 1;
export const APP_CONFIG = {
  toastDurationMs: 5000,
  /** Sepete ekleme düğmesinde "Sepete Eklendi" yazısının kalma süresi. */
  addedLabelDurationMs: 2000,
  /** Düğmeli bildirim, düğmesine klavyeyle de yetişilebilsin diye daha uzun durur. */
  actionToastDurationMs: 15000,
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
/** Sepetteki fiyatlar ya da indirim değişti; gönderilen toplam güncel değil (backend'deki ErrorResponse kodu). */
export const ORDER_TOTAL_CHANGED = 1038;
/** Onaylanan yasal metinlerin yeni sürümü yayımlandı (backend'deki ErrorResponse kodu). */
export const LEGAL_TEXTS_CHANGED = 1039;
/** Link belirteci başka bir kategoride ya da üründe kullanılıyor (backend'deki ErrorResponse kodları). */
export const CATEGORY_SLUG_TAKEN = 1026;
export const PRODUCT_SLUG_TAKEN = 1087;
/** Görselin küçük kopyaları eksik ya da görselle uyuşmuyor (backend'deki ErrorResponse kodu). */
export const IMAGE_COPIES_REJECTED = 1062;
/** Stok, yönetici düzenlerken değişti (backend'deki ErrorResponse kodu). */
export const STOCK_CHANGED = 1086;

/** Ana sayfada gösterilen öne çıkan ürün sayısı. */
export const FEATURED_LIMIT = 10;
export const PRODUCTS_PER_PAGE = 24;
/** Backend'deki arama sınırıyla aynıdır. */
export const MAX_KEYWORD_LENGTH = 100;

export const PRODUCT_DETAIL_PREFIX = '/urun/';
/** Ana kategoriler ve alt kategoriler için ortaktır. */
export const CATEGORY_PREFIX = '/kategori/';
export const LEGAL_PREFIX = '/yasal/';

/** Anahtarlar backend'deki LegalTextType değerleridir. */
export const LEGAL_SLUGS = {
  PRE_INFORMATION: 'on-bilgilendirme-formu',
  RETURNS: 'teslimat-ve-iade',
  DISTANCE_SALES: 'mesafeli-satis-sozlesmesi',
  PRIVACY: 'kvkk',
} as const;
export type LegalTextType = keyof typeof LEGAL_SLUGS;

export const LEGAL_TITLES: Record<LegalTextType, string> = {
  PRE_INFORMATION: 'Ön bilgilendirme formu',
  DISTANCE_SALES: 'Mesafeli satış sözleşmesi',
  RETURNS: 'Teslimat ve iade',
  PRIVACY: 'KVKK aydınlatma metni',
};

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
