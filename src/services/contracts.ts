import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type {
  Address, AddressInput, Cart, Coupon, DashboardStats, Order, PageResult, Payment, Product, RegisterPayload, User,
} from '../models';

export interface ProductQuery { keyword?: string; categoryId?: string; page?: number; size?: number }
export interface UserQuery { keyword?: string; role?: 'CUSTOMER' | 'ADMIN'; enabled?: boolean; page?: number; size?: number }
export interface OrderQuery { keyword?: string; status?: string; page?: number; size?: number }
export interface CouponQuery { keyword?: string; page?: number; size?: number }
export interface OrderInput { shippingAddressId: string; billingAddressId: string; couponCode?: string; giftWrapping?: boolean; giftNote?: string; notes?: string }
export interface GuestOrderInput { firstName: string; lastName: string; email: string; phone: string; shippingAddress: Omit<AddressInput, 'isDefault'>; billingAddress?: Omit<AddressInput, 'isDefault'>; items: Array<{ productId: string; quantity: number }>; couponCode?: string; giftWrapping?: boolean; giftNote?: string; notes?: string }
export interface PaymentInput { orderId: string; cardHolderName: string; cardNumber: string; expireMonth: string; expireYear: string; cvc: string; checkoutToken?: string }
export interface ProductInput { name: string; description?: string; sku: string; price: number; discountPercentage?: number; categoryId: string; active?: boolean; featured?: boolean }
export interface CategoryInput { name: string; parentId?: string; imageUrl?: string; displayOrder?: number; active?: boolean }
export interface CouponInput { code: string; description?: string; discountType: string; discountValue: number; maxDiscountAmount?: number; validFrom?: string; validUntil?: string; maxUsage?: number; maxUsagePerUser?: number; conditions?: Array<{ type: string; value: string }>; assignmentType: string }

export interface MiranneServices {
  readonly environment: RuntimeEnvironment;
  readonly auth: {
    isAuthenticated(): boolean;
    beginLogin(returnTo?: string): Promise<void>;
    completeLoginCallback(): Promise<User>;
    logout(): Promise<void>;
    register(payload: RegisterPayload): Promise<User>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    getProfile(): Promise<User>;
    updateProfile(payload: Pick<User, 'firstName' | 'lastName' | 'phone'>): Promise<User>;
    changePassword(currentPassword: string, newPassword: string): Promise<void>;
  };
  readonly catalog: {
    getProducts(query?: ProductQuery): Promise<PageResult<Product>>;
    getProduct(slug: string): Promise<Product>;
    getCategories(): Promise<Array<{ id: string; label: string; slug: string; parentId?: string; imageUrl?: string; active: boolean; displayOrder: number }>>;
    getCategory(id: string): Promise<{ id: string; label: string; slug: string; parentId?: string; imageUrl?: string; active: boolean; displayOrder: number }>;
    getSubcategories(id: string): Promise<Array<{ id: string; label: string; slug: string; parentId?: string; imageUrl?: string; active: boolean; displayOrder: number }>>;
  };
  readonly cart: {
    get(): Promise<Cart>;
    add(productId: string, quantity: number): Promise<Cart>;
    update(productId: string, quantity: number): Promise<Cart>;
    remove(productId: string): Promise<Cart>;
    clear(): Promise<void>;
  };
  readonly profile: {
    getAddresses(): Promise<Address[]>;
    addAddress(input: AddressInput): Promise<Address>;
    updateAddress(id: string, input: AddressInput): Promise<Address>;
    deleteAddress(id: string): Promise<void>;
    setDefaultAddress(id: string): Promise<void>;
  };
  readonly favorites: {
    list(page?: number, size?: number): Promise<PageResult<Product>>;
    add(productId: string): Promise<void>;
    remove(productId: string): Promise<void>;
    check(productId: string): Promise<boolean>;
  };
  readonly orders: {
    list(page?: number, size?: number): Promise<PageResult<Order>>;
    create(input: OrderInput): Promise<Order>;
    createGuest(input: GuestOrderInput): Promise<Order>;
    track(orderNumber: string): Promise<Order>;
  };
  readonly coupons: { validate(code: string, orderTotal: number, productCount: number, categoryIds: string[]): Promise<{ code: string; discountAmount: { amount: number; currency: string } }> };
  readonly payments: { initialize(input: PaymentInput): Promise<string>; getByOrderId(orderId: string): Promise<Payment> };
  readonly admin: {
    getDashboard(): Promise<DashboardStats>;
    searchUsers(query?: UserQuery): Promise<PageResult<User>>;
    getUser(id: string): Promise<User>;
    searchProducts(query?: ProductQuery): Promise<PageResult<Product>>;
    getProduct(id: string): Promise<Product>;
    createProduct(input: ProductInput): Promise<Product>;
    updateProduct(id: string, input: ProductInput): Promise<Product>;
    deleteProduct(id: string): Promise<void>;
    updateStock(id: string, quantity: number, status: string): Promise<Product>;
    uploadProductImage(id: string, file: File, altText?: string): Promise<Product>;
    deleteProductImage(id: string, imageId: string): Promise<void>;
    setPrimaryImage(id: string, imageId: string): Promise<Product>;
    reorderImages(id: string, imageIds: string[]): Promise<Product>;
    getCategories(): Promise<Array<{ id: string; label: string; slug: string; parentId?: string; imageUrl?: string; active: boolean; displayOrder: number }>>;
    getCategory(id: string): Promise<unknown>;
    createCategory(input: CategoryInput): Promise<unknown>;
    updateCategory(id: string, input: CategoryInput): Promise<unknown>;
    deleteCategory(id: string): Promise<void>;
    searchOrders(query?: OrderQuery): Promise<PageResult<Order>>;
    getOrder(id: string): Promise<Order>;
    updateOrderStatus(id: string, status: string, note?: string): Promise<Order>;
    setCargo(id: string, cargoCompany: string, trackingLink: string): Promise<Order>;
    searchCoupons(query?: CouponQuery): Promise<PageResult<Coupon>>;
    createCoupon(input: CouponInput): Promise<Coupon>;
    updateCoupon(id: string, input: CouponInput): Promise<Coupon>;
    deactivateCoupon(id: string): Promise<void>;
    getCouponAssignments(id: string): Promise<unknown[]>;
    assignCoupon(id: string, userIds: string[]): Promise<void>;
    revokeCoupon(id: string, userId: string): Promise<void>;
  };
}
