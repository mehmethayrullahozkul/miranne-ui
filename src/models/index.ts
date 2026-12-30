import type { LegalTextType } from '../constants/app';

export type ProductCategory = string;
export type UserRole = 'CUSTOMER' | 'ADMIN';
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER';

export interface Money {
  amount: number;
  currency: string;
}

export interface ProductImage {
  id: string;
  url: string;
  altText: string;
  displayOrder: number;
  isPrimary: boolean;
}

/** Ürünün satıldığı ölçü; stok ölçüye göre tutulur. */
export interface ProductSize {
  sizeOptionId: string;
  name: string;
  /** Kısa açıklama; yoksa boş metin. */
  description: string;
  stockQuantity: number;
}

export interface SizeOption { id: string; name: string; description: string }

/** Birlikte kullanılan ölçüler, ör. "Yüzük ölçüsü": 14, 16, 18. Her ürünün bir grubu vardır. */
export interface SizeGroup { id: string; name: string; options: SizeOption[] }

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Ürünün doğrudan bağlı olduğu (alt) kategori. */
  categoryId: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  currency: string;
  imageUrl: string;
  images: ProductImage[];
  description: string;
  sku: string;
  featured: boolean;
  active: boolean;
  stockStatus: StockStatus;
  /** Bütün ölçülerin toplam stoğu. */
  stockQuantity: number;
  sizes: ProductSize[];
  /** Yalnızca yönetim panelinde dolu gelir. */
  sizeGroupId?: string;
}

export interface Category {
  id: ProductCategory;
  label: string;
  slug: string;
  parentId?: string;
  imageUrl?: string;
  active: boolean;
  displayOrder: number;
  /** Ana sayfada, yuvarlak fotoğraflı bağlantılar arasında gösterilir. */
  featured: boolean;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  enabled: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  size: ProductSize;
  quantity: number;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  totalAmount: Money;
  itemCount: number;
}

export interface Address {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood?: string;
  addressLine: string;
  postalCode?: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, 'id'>;

export interface OrderItem {
  productId: string;
  productName: string;
  sizeOptionId: string;
  sizeName: string;
  unitPrice: Money;
  quantity: number;
  subtotal: Money;
}

export interface StatusChange {
  fromStatus?: string;
  toStatus: string;
  changedAt: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  items: OrderItem[];
  status: string;
  shippingAddress: Address;
  billingAddress: Address;
  subtotal: Money;
  discountAmount: Money;
  shippingCost: Money;
  totalAmount: Money;
  couponCode?: string;
  cargoTrackingLink?: string;
  cargoCompany?: string;
  giftWrapping: boolean;
  giftNote?: string;
  notes?: string;
  statusHistory: StatusChange[];
  /** Havalenin son günü (`2026-12-12`); ödenmeyen siparişi yönetici iptal edebilir. */
  paymentDueDate: string;
  createdAt: string;
  updatedAt: string;
}

/** Siparişle ilgili son e-posta. Müşteriye ulaşmadan sipariş ilerletilemez. */
export interface OrderEmail {
  type: 'ORDER_RECEIVED' | 'ORDER_APPROVED' | 'ORDER_SHIPPED' | 'ORDER_CANCELLED' | 'REFUND_REQUESTED';
  /** FAILED: otomatik denemeler bitti. CONFIRMED: müşteriye başka yolla ulaşıldı. */
  status: 'PENDING' | 'SENT' | 'FAILED' | 'CONFIRMED';
  attemptCount: number;
  nextAttemptAt: string;
  deliveredAt?: string;
  confirmationNote?: string;
}

/** Yönetim panelinde görünen sipariş: müşteriye dönen alanlara ek olarak. */
export interface AdminOrder extends Order {
  /** Yalnızca misafir siparişinde doludur. */
  guest?: { firstName: string; lastName: string; email: string; phone?: string };
  /** Siparişin geçebileceği durumlar. */
  nextStatuses: string[];
  /** E-posta takibinden önceki siparişlerde boştur. */
  latestEmail?: OrderEmail;
  /** Müşterinin sipariş verirken onayladığı metinler; onay zorunlu olmadan önceki siparişlerde sürümler 0'dır. */
  legalAcceptance: { preInformationVersion: number; distanceSalesVersion: number; acceptedAt: string };
}

export interface CheckoutPreferences {
  giftWrapping: boolean;
  giftNote: string;
  notes: string;
}

export interface GuestCheckoutDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  city: string;
  district: string;
  neighborhood: string;
  addressLine: string;
  postalCode: string;
}

export interface BankTransferDetails {
  bankName: string;
  accountHolder: string;
  iban: string;
}

export interface ShippingSettings {
  /** 0 ise kargo ücretsizdir. */
  fee: number;
  /** Ürün toplamı bu tutara ulaşınca kargo ücretsiz olur; 0 ise sınır yoktur. */
  freeThreshold: number;
  /** Mağazada gösterilen kargo yazısı; boşsa yazı ücret ve sınırdan oluşturulur. */
  notice: string;
}

/** Mağazanın herkese açık iletişim ve satıcı bilgileri. Doldurulmamış bilgi boş metindir. */
export interface StoreInfo {
  email: string;
  phone: string;
  workingHours: string;
  legalName: string;
  address: string;
  taxOffice: string;
  taxNumber: string;
  etbisUrl: string;
  etbisQrCodeUrl: string;
}

export interface AdminStoreInfo extends StoreInfo {
  /** Yeni siparişlerin bildirildiği adres; boşsa bildirim gönderilmez. */
  orderNotificationEmail: string;
}

export interface LegalText {
  type: LegalTextType;
  /** Her değişiklikte artar; siparişte müşterinin onayladığı sürüm gönderilir. */
  version: number;
  publishedAt: string;
  /** Metinde köşeli parantezli, doldurulmamış yer varsa doğrudur. */
  draft: boolean;
  body: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

export type AuditEventType = 'ACCOUNT_REGISTERED' | 'ORDER_CREATED' | 'ORDER_STATUS_CHANGED' | 'LEGAL_TEXT_PUBLISHED' | 'LOGIN_SUCCEEDED' | 'LOGIN_REJECTED' | 'ADMIN_LOGIN_SUCCEEDED' | 'ADMIN_LOGIN_REJECTED' | 'SECOND_FACTOR_ENABLED';

export interface AuditEntry {
  sequence: number;
  occurredAt: string;
  type: AuditEventType;
  /** Misafirde boştur. */
  actorId: string | null;
  /** İlgili sipariş ya da hesap. */
  subjectId: string | null;
  details: Record<string, string>;
  /** Müşterinin isteğiyle silindiyse boştur. */
  clientIp: string | null;
  /** Olaya yol açan istek (JSON), gizli alanlar maskeli. Silindiyse null, istek yoksa boş metin. */
  request: string | null;
  /** İmza geçerliyse doğrudur; kayıt sonradan değiştirildiyse yanlıştır. */
  intact: boolean;
}

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Koşula özgü alanlar `type` değerine göre değişir. */
export type CouponCondition = { type: string } & Record<string, unknown>;

export interface CouponAssignment {
  userId: string;
  assignedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: string;
  discountValue: number;
  maxDiscountAmount?: number;
  conditions: CouponCondition[];
  active: boolean;
  validFrom?: string;
  validUntil?: string;
  currentUsageCount: number;
  /** 0 ise sınırsız. */
  maxTotalUsage: number;
  maxUsagePerUser: number;
  assignmentType: string;
  /** false ise kupon hiçbir müşteri listesinde görünmez, kodu bilen kullanabilir. */
  visibleToCustomers: boolean;
}

/** Müşterinin kullanabileceği kupon. */
export interface CustomerCoupon extends Pick<Coupon, 'code' | 'discountType' | 'discountValue' | 'maxDiscountAmount' | 'conditions'> {
  usageLimitPerUser: number;
  validUntil: string;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  todayRevenue: Money;
  weekRevenue: Money;
  monthRevenue: Money;
  lowStockAlerts: Array<{ productId: string; productName: string; sizeName: string; quantity: number }>;
}

export type IconName = 'menu' | 'search' | 'user' | 'bag' | 'sort' | 'filter' | 'close' | 'back' | 'minus' | 'plus' | 'check' | 'chevron' | 'heart';

export interface MenuItem {
  id: string;
  label: string;
  route: string;
}

export interface AppContent {
  brandName: string;
  header: Record<string, string>;
  home: Record<string, string>;
  products: Record<string, string>;
  search: Record<string, string>;
  auth: Record<string, string>;
  cart: Record<string, string>;
  checkout: Record<string, string>;
  coupon: Record<string, string>;
  totals: Record<string, string>;
  profile: Record<string, string>;
  common: Record<string, string>;
  footer: Record<string, string>;
  contact: Record<string, string>;
  legal: Record<string, string>;
}

export interface AppBootstrap {
  /** Ana kategoriler; ilk sırada "Tüm ürünler". */
  categories: Category[];
  /** Ürünü olan alt kategoriler. */
  subcategories: Category[];
  menuItems: MenuItem[];
  content: AppContent;
  shipping: ShippingSettings;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
  /** Formda gösterilen KVKK metninin sürümü. */
  privacyVersion: number;
}
