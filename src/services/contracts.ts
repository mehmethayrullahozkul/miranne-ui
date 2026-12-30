import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type { LegalTextType } from '../constants/app';
import type {
  Address, AddressInput, AdminOrder, AdminReview, AdminStoreInfo, AuditEntry, AuditEventType, BankTransferDetails, Cart, Category, Coupon, CouponAssignment, CouponCondition, CustomerCoupon, CustomerReview, DashboardStats, LegalText, Order, OwnReview, PageResult, Product, ProductReviews, RegisterPayload, ReviewStatus, ShippingSettings, SizeGroup, StoreInfo, User,
} from '../models';

export interface ProductQuery { keyword?: string; categoryId?: string; minPrice?: string; maxPrice?: string; inStock?: boolean; onSale?: boolean; featured?: boolean; sort?: 'RECOMMENDED' | 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC'; page?: number; size?: number }
export interface AdminProductQuery { keyword?: string; active?: boolean; featured?: boolean; page?: number; size?: number }
export interface UserQuery { keyword?: string; role?: 'CUSTOMER' | 'ADMIN'; enabled?: boolean; page?: number; size?: number }
export interface OrderQuery { keyword?: string; status?: string; page?: number; size?: number }
export interface AuditQuery { type?: AuditEventType; page?: number; size?: number }
export interface ReviewQuery { status: ReviewStatus; page?: number; size?: number }
export interface CouponQuery { keyword?: string; page?: number; size?: number }
/**
 * `checkoutKey`: aynı siparişin tekrarında aynı kalan anahtar (utils/checkoutDraft); backend tekrarda ilk siparişi döndürür.
 * Müşterinin gördüğü kargo ücreti ve toplam ile onayladığı metinlerin sürümleri. Biri güncel değilse sipariş
 * SHIPPING_COST_CHANGED, ORDER_TOTAL_CHANGED ya da LEGAL_TEXTS_CHANGED hatasıyla reddedilir.
 */
export interface OrderConfirmation { checkoutKey: string; shippingCost: number; totalAmount: number; preInformationVersion: number; distanceSalesVersion: number }
export interface OrderInput extends OrderConfirmation { shippingAddressId: string; billingAddressId: string; couponCode?: string; giftWrapping?: boolean; giftNote?: string; notes?: string }
/** `emailVerificationCode`: orders.sendGuestVerificationCode ile e-postaya gönderilen 6 haneli kod. */
export interface GuestOrderInput extends OrderConfirmation { firstName: string; lastName: string; email: string; emailVerificationCode: string; phone: string; shippingAddress: Omit<AddressInput, 'isDefault'>; billingAddress: { type: 'SAME_AS_SHIPPING' } | { type: 'CUSTOM'; address: Omit<AddressInput, 'isDefault'> }; items: Array<{ productId: string; sizeOptionId: string; quantity: number }>; couponCode?: string; giftWrapping?: boolean; giftNote?: string; notes?: string }
export interface GuestOrderResult { order: Order; checkoutToken: string; checkoutTokenExpiresAt: string }
export interface GuestOrderProof { checkoutToken?: string; email?: string }
/** `material`, `careInstructions` ve `preparationDays` her zaman gönderilir; backend eksik gelen bilgiyi siler. */
export interface ProductInput { name: string; slug: string; description?: string; material: string; careInstructions: string; preparationDays: number; sku: string; price: number; discountPercentage?: number; categoryId: string; active?: boolean; featured?: boolean; image?: File }
/** Ürünün ölçü grubu ve satıldığı ölçülerin stoğu (ölçü ID'sine göre). */
export interface ProductSizesInput { sizeGroupId: string; stockBySize: Record<string, number> }
/** `etbisQrCode` verilmezse mevcut görsel kalır. */
export interface StoreInfoInput extends Omit<AdminStoreInfo, 'etbisQrCodeUrl'> { etbisQrCode?: File }
export interface SizeGroupInput { name: string; options: Array<{ id?: string; name: string; description: string }> }
export interface CategoryInput { name: string; slug: string; description: string; parentId?: string; image?: File; displayOrder?: number; active?: boolean }
export interface CouponInput { code: string; description?: string; discountType: 'PERCENTAGE' | 'FIXED_AMOUNT'; discountValue: number; maxDiscountAmount?: number; validFrom?: string; validUntil?: string; maxUsage?: number; maxUsagePerUser?: number; conditions?: CouponCondition[]; assignmentType: 'ALL_USERS' | 'SPECIFIC_USERS'; visibleToCustomers: boolean; active?: boolean }

export interface MiranneServices {
  readonly environment: RuntimeEnvironment;
  readonly auth: {
    isAuthenticated(): boolean;
    /** Oturum bittiğinde ve yenilenemediğinde çağrılır; dönen fonksiyon dinlemeyi bırakır. */
    onSessionExpired(listener: () => void): () => void;
    beginLogin(returnTo?: string): Promise<void>;
    completeLoginCallback(): Promise<User>;
    logout(): Promise<void>;
    register(payload: RegisterPayload): Promise<User>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    /** Doğrulama bekleyen hesabın e-postasına yeni kod gönderir; böyle bir hesap yoksa da hata vermez. */
    sendVerificationCode(email: string): Promise<void>;
    /** Hesabın e-postasını doğrular; bundan sonra hesapla giriş yapılabilir. */
    verifyEmail(email: string, code: string): Promise<void>;
    getProfile(): Promise<User>;
    updateProfile(payload: Pick<User, 'firstName' | 'lastName' | 'phone'>): Promise<User>;
    changePassword(currentPassword: string, newPassword: string): Promise<void>;
  };
  readonly catalog: {
    /** Açılışta kategorileri, kargo ücretini ve açılan ürünün verisini sayfa çizilmeden ister; ilk okumalar bu yanıtları kullanır. */
    startLoading(productSlug: string | null): void;
    getProducts(query?: ProductQuery): Promise<PageResult<Product>>;
    getProduct(slug: string): Promise<Product>;
    /** Daha önce yüklenmiş ürün; fiyatı ve stoğu eskimiş olabilir. */
    getLoadedProduct(slug: string): Product | undefined;
    /** Satışta olmayan ürünler dönmez. */
    getProductsByIds(ids: string[]): Promise<Product[]>;
    getSimilarProducts(slug: string): Promise<Product[]>;
    /** Ana kategoriler ve satışta ürünü olan alt kategoriler. */
    getCategories(): Promise<Category[]>;
  };
  readonly cart: {
    get(): Promise<Cart>;
    add(productId: string, sizeOptionId: string, quantity: number): Promise<Cart>;
    update(productId: string, sizeOptionId: string, quantity: number): Promise<Cart>;
    remove(productId: string, sizeOptionId: string): Promise<Cart>;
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
    /** Bütün favorilerin ürün ID'leri. */
    productIds(): Promise<string[]>;
  };
  readonly reviews: {
    /** Yalnızca onaylanmış yorumlar; en yeni önce gelir. */
    list(productId: string, page: number, size: number): Promise<ProductReviews>;
    /** Giriş yapan müşterinin bu ürüne yorumu. */
    getOwn(productId: string): Promise<CustomerReview>;
    create(productId: string, rating: number, comment: string): Promise<OwnReview>;
    remove(id: string): Promise<void>;
  };
  readonly orders: {
    list(page?: number, size?: number): Promise<PageResult<Order>>;
    create(input: OrderInput): Promise<Order>;
    /** Kayıtlı hesabı olmayan e-postaya misafir siparişi için kod gönderir. */
    sendGuestVerificationCode(email: string): Promise<void>;
    createGuest(input: GuestOrderInput): Promise<GuestOrderResult>;
    track(orderNumber: string, proof?: GuestOrderProof): Promise<Order>;
    getBankTransfer(): Promise<BankTransferDetails>;
    getShippingSettings(): Promise<ShippingSettings>;
  };
  readonly store: {
    getInfo(): Promise<StoreInfo>;
    getLegalText(type: LegalTextType): Promise<LegalText>;
  };
  readonly coupons: {
    /** Müşterinin kullanabileceği kuponlar; giriş yapılmadıysa yalnızca herkese açık olanlar. */
    list(): Promise<CustomerCoupon[]>;
    validate(code: string, orderTotal: number, productCount: number, categoryIds: string[]): Promise<{ code: string; discountAmount: { amount: number; currency: string } }>;
  };
  readonly admin: {
    getDashboard(): Promise<DashboardStats>;
    searchUsers(query?: UserQuery): Promise<PageResult<User>>;
    getUser(id: string): Promise<User>;
    /** Satıştan kaldırılan ürünler de döner. */
    searchProducts(query?: AdminProductQuery): Promise<PageResult<Product>>;
    getProduct(id: string): Promise<Product>;
    createProduct(input: ProductInput & ProductSizesInput): Promise<Product>;
    updateProduct(id: string, input: ProductInput): Promise<Product>;
    deleteProduct(id: string): Promise<void>;
    setProductFeatured(id: string, featured: boolean): Promise<void>;
    /** `expectedStockBySize`: düzenlemeye başlarken görülen stok; bu arada satış olduysa STOCK_CHANGED hatası döner. */
    updateStock(id: string, sizes: ProductSizesInput, expectedStockBySize: Record<string, number>, status: string): Promise<Product>;
    uploadProductImage(id: string, file: File, altText?: string): Promise<Product>;
    deleteProductImage(id: string, imageId: string): Promise<void>;
    setPrimaryImage(id: string, imageId: string): Promise<Product>;
    /** Görselin ekran okuyucuya okunan açıklaması. */
    updateImageAltText(id: string, imageId: string, altText: string): Promise<Product>;
    reorderImages(id: string, imageIds: string[]): Promise<Product>;
    /** Kapalı olanlar dahil ana kategoriler; her birinin ardından alt kategorileri. */
    getSizeGroups(): Promise<SizeGroup[]>;
    createSizeGroup(input: SizeGroupInput): Promise<unknown>;
    /** Gönderilmeyen seçenekler silinir. */
    updateSizeGroup(id: string, input: SizeGroupInput): Promise<unknown>;
    deleteSizeGroup(id: string): Promise<void>;
    getCategories(): Promise<Category[]>;
    setCategoryFeatured(id: string, featured: boolean): Promise<void>;
    /** `image` zorunludur. */
    createCategory(input: CategoryInput): Promise<unknown>;
    /** `image` verilmezse kategorinin görseli değişmez. */
    updateCategory(id: string, input: CategoryInput): Promise<unknown>;
    deleteCategory(id: string): Promise<void>;
    searchOrders(query?: OrderQuery): Promise<PageResult<AdminOrder>>;
    getOrder(id: string): Promise<AdminOrder>;
    updateOrderStatus(id: string, status: string, note?: string): Promise<AdminOrder>;
    /** Siparişi kargoya verir; kargodaki siparişte bilgiyi düzeltir. */
    setCargo(id: string, cargoCompany: string, trackingLink: string): Promise<AdminOrder>;
    /** Müşteriye ulaşmamış e-postayı hemen yeniden gönderim sırasına alır. */
    retryOrderEmail(id: string): Promise<AdminOrder>;
    /** Müşteriye e-posta dışında ulaşıldığını kaydeder. */
    confirmOrderEmail(id: string, note: string): Promise<AdminOrder>;
    updateShippingSettings(settings: ShippingSettings): Promise<ShippingSettings>;
    getStoreInfo(): Promise<AdminStoreInfo>;
    updateStoreInfo(input: StoreInfoInput): Promise<AdminStoreInfo>;
    /** Metnin yeni sürümünü yayımlar; metin aynıysa sürüm değişmez. */
    updateLegalText(type: LegalTextType, body: string): Promise<LegalText>;
    searchAuditLog(query?: AuditQuery): Promise<PageResult<AuditEntry>>;
    searchReviews(query: ReviewQuery): Promise<PageResult<AdminReview>>;
    approveReview(id: string): Promise<void>;
    /** `reason` yorumu yazan müşteriye gösterilir. */
    rejectReview(id: string, reason: string): Promise<void>;
    searchCoupons(query?: CouponQuery): Promise<PageResult<Coupon>>;
    createCoupon(input: CouponInput): Promise<Coupon>;
    updateCoupon(id: string, input: CouponInput): Promise<Coupon>;
    getCoupon(id: string): Promise<Coupon>;
    getCouponAssignments(id: string): Promise<CouponAssignment[]>;
    assignCoupon(id: string, userIds: string[]): Promise<void>;
    revokeCoupon(id: string, userId: string): Promise<void>;
  };
}
