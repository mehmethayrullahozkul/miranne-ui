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

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryId: string;
  price: number;
  originalPrice?: number;
  currency: string;
  imageUrl: string;
  images: ProductImage[];
  description: string;
  sku: string;
  featured: boolean;
  active: boolean;
  stockStatus: StockStatus;
  stockQuantity: number;
}

export interface Category {
  id: ProductCategory;
  label: string;
  slug: string;
  parentId?: string;
  imageUrl?: string;
  active: boolean;
  displayOrder: number;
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
  unitPrice: Money;
  quantity: number;
  subtotal: Money;
}

export interface StatusChange {
  fromStatus?: string;
  toStatus: string;
  changedAt: string;
  changedBy?: string;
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
  paymentStatus: string;
  cargoTrackingLink?: string;
  cargoCompany?: string;
  giftWrapping: boolean;
  giftNote?: string;
  notes?: string;
  statusHistory: StatusChange[];
  createdAt: string;
  updatedAt: string;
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

export interface CheckoutPreferences {
  giftWrapping: boolean;
  giftNote: string;
  notes: string;
}

export interface GuestCheckoutDraft {
  details: GuestCheckoutDetails;
  preferences: CheckoutPreferences;
  updatedAt: string;
}

export interface CheckoutReceipt {
  orderId: string;
  orderNumber: string;
  email: string;
  isGuest: boolean;
  totalAmount: Money;
  completedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: Money;
  status: string;
  paymentMethod: string;
  paidAt?: string;
  createdAt: string;
}

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: string;
  discountValue: number;
  active: boolean;
  validFrom?: string;
  validUntil?: string;
  currentUsageCount: number;
  maxTotalUsage?: number;
  assignmentType: string;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  todayRevenue: Money;
  weekRevenue: Money;
  monthRevenue: Money;
  lowStockAlerts: Array<{ productId: string; productName: string; quantity: number }>;
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  eyebrow: string;
  title: string;
  description: string;
}

export type IconName = 'menu' | 'search' | 'user' | 'bag' | 'sort' | 'filter' | 'close' | 'back' | 'minus' | 'plus' | 'check' | 'chevron';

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
  profile: Record<string, string>;
  common: Record<string, string>;
}

export interface AppBootstrap {
  products: Product[];
  categories: Category[];
  slides: HeroSlide[];
  menuItems: MenuItem[];
  content: AppContent;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}
