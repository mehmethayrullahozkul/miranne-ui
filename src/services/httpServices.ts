import type { RuntimeEnvironment } from '../config/runtimeConfig';
import fallbackProductImage from '../../images/gorsel_2.png';
import type { Address, AdminOrder, AdminReview, AdminStoreInfo, AuditEntry, BankTransferDetails, Cart, Category, Coupon, CouponAssignment, CustomerCoupon, DashboardStats, LegalText, Money, Order, OwnReview, PageResult, Product, ProductReviews, ProductSize, ShippingSettings, SizeGroup, StoreInfo, User } from '../models';
import { authSession, createPkceChallenge, randomUrlSafe } from './authSession';
import type { CategoryInput, CouponInput, MiranneServices, ProductInput, StoreInfoInput } from './contracts';
import { ApiError, HttpClient } from './httpClient';
import { requestHumanToken } from './humanCheck';
import { appendImage } from '../utils/imageUpload';
import { isUuid } from '../utils/legacyRoutes';

interface MoneyDto { amount?: number; currency?: string }
interface ImageVariantDto { url: string; width: number }
interface ImageDto { id?: string; url?: string; width?: number; height?: number; variants?: ImageVariantDto[]; altText?: string; displayOrder?: number; isPrimary?: boolean }
interface ProductSizeDto { sizeOptionId?: string; name?: string; description?: string; stockQuantity?: number }
interface ProductDto { id?: string; name?: string; slug?: string; description?: string; material?: string; careInstructions?: string; preparationDays?: number; storePreparationDays?: number; sku?: string; price?: MoneyDto; effectivePrice?: MoneyDto; discountPercentage?: number; stockStatus?: Product['stockStatus']; stockQuantity?: number; sizes?: ProductSizeDto[]; sizeGroupId?: string; categoryId?: string; images?: ImageDto[]; active?: boolean; featured?: boolean }
interface CategoryDto { id?: string; name?: string; slug?: string; description?: string; parentId?: string; imageUrl?: string; imageWidth?: number; imageHeight?: number; imageVariants?: ImageVariantDto[]; displayOrder?: number; active?: boolean; featured?: boolean }
interface UserDto { id?: string; email?: string; firstName?: string; lastName?: string; phone?: string; role?: User['role']; enabled?: boolean; createdAt?: string }
interface AddressDto extends Omit<Address, 'id'> { id?: string }
interface CartItemDto { productId?: string; productName?: string; sizeOptionId?: string; sizeName?: string; unitPrice?: MoneyDto; quantity?: number; subtotal?: MoneyDto }
interface CartDto { id?: string; items?: CartItemDto[]; totalAmount?: MoneyDto; itemCount?: number }
interface ShippingSettingsDto { fee?: MoneyDto; freeShippingThreshold?: MoneyDto; notice?: string }
interface PageDto<T> { content?: T[]; page?: number; size?: number; totalElements?: number; totalPages?: number }
interface DiscountDto { discount?: { type?: string; value?: number; maxDiscountAmount?: number } }
type CouponDto = Omit<Coupon, 'discountType' | 'discountValue' | 'maxDiscountAmount'> & DiscountDto;
type CustomerCouponDto = Omit<CustomerCoupon, 'discountType' | 'discountValue' | 'maxDiscountAmount'> & DiscountDto;

/** Backend'deki PageResponse.MAX_SIZE ile aynıdır. */
const MAX_IDS_PER_REQUEST = 100;

const money = (dto?: MoneyDto): Money => ({ amount: Number(dto?.amount ?? 0), currency: dto?.currency ?? 'TRY' });

function mapSize(dto: ProductSizeDto): ProductSize {
  return { sizeOptionId: dto.sizeOptionId ?? '', name: dto.name ?? '', description: dto.description ?? '', stockQuantity: dto.stockQuantity ?? 0 };
}

function mapProduct(dto: ProductDto): Product {
  const images = (dto.images ?? []).map((image, index) => ({
    id: image.id ?? `${dto.id}-image-${index}`, url: image.url ?? fallbackProductImage, width: image.width ?? 0, height: image.height ?? 0, variants: image.variants ?? [], altText: image.altText ?? dto.name ?? '',
    displayOrder: image.displayOrder ?? index, isPrimary: image.isPrimary ?? index === 0,
  }));
  const listPrice = money(dto.price);
  const effectivePrice = money(dto.effectivePrice ?? dto.price);
  return {
    id: dto.id ?? '', slug: dto.slug ?? dto.id ?? '', name: dto.name ?? '', description: dto.description ?? '', sku: dto.sku ?? '',
    material: dto.material ?? '', careInstructions: dto.careInstructions ?? '', preparationDays: dto.preparationDays ?? 0, storePreparationDays: dto.storePreparationDays ?? 0,
    categoryId: dto.categoryId ?? '', price: effectivePrice.amount,
    originalPrice: effectivePrice.amount < listPrice.amount ? listPrice.amount : undefined, discountPercentage: dto.discountPercentage ? Number(dto.discountPercentage) : undefined, currency: effectivePrice.currency,
    image: images.find((image) => image.isPrimary) ?? images[0] ?? { url: fallbackProductImage, width: 0, height: 0, variants: [] }, images,
    featured: dto.featured ?? false, active: dto.active ?? true, stockStatus: dto.stockStatus ?? 'OUT_OF_STOCK', stockQuantity: dto.stockQuantity ?? 0,
    sizes: (dto.sizes ?? []).map(mapSize), sizeGroupId: dto.sizeGroupId,
  };
}

function mapShippingSettings(dto: ShippingSettingsDto): ShippingSettings {
  return { fee: money(dto.fee).amount, freeThreshold: money(dto.freeShippingThreshold).amount, notice: dto.notice ?? '' };
}

function mapCategory(dto: CategoryDto): Category {
  const image = dto.imageUrl ? { url: dto.imageUrl, width: dto.imageWidth ?? 0, height: dto.imageHeight ?? 0, variants: dto.imageVariants ?? [] } : undefined;
  return { id: dto.id ?? '', label: dto.name ?? '', slug: dto.slug ?? dto.id ?? '', description: dto.description ?? '', parentId: dto.parentId, image, active: dto.active ?? true, displayOrder: dto.displayOrder ?? 0, featured: dto.featured ?? false };
}

function mapUser(dto: UserDto): User {
  return { id: dto.id ?? '', email: dto.email ?? '', firstName: dto.firstName ?? '', lastName: dto.lastName ?? '', phone: dto.phone ?? '', role: dto.role ?? 'CUSTOMER', enabled: dto.enabled ?? true, createdAt: dto.createdAt };
}

function mapDiscount({ discount }: CouponDto | CustomerCouponDto) {
  return { discountType: discount?.type ?? '', discountValue: Number(discount?.value ?? 0), maxDiscountAmount: discount?.maxDiscountAmount ?? undefined };
}

function mapCoupon(dto: CouponDto): Coupon {
  return { ...dto, ...mapDiscount(dto), conditions: dto.conditions ?? [] };
}

/** Kategorinin alanları JSON, görseli dosya olarak aynı istekte gider. */
async function categoryRequest({ image, ...data }: CategoryInput): Promise<FormData> {
  const body = new FormData();
  body.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (image) await appendImage(body, 'image', image);
  return body;
}

/** QR kodu küçültülmez: yeniden sıkıştırma kenarlarını bozup okunmaz hâle getirebilir. */
function storeInfoRequest({ etbisQrCode, ...data }: StoreInfoInput): FormData {
  const body = new FormData();
  body.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
  if (etbisQrCode) body.append('etbisQrCode', etbisQrCode);
  return body;
}

function couponRequest(input: CouponInput) {
  const { discountType, discountValue, maxDiscountAmount, maxUsage, maxUsagePerUser, ...rest } = input;
  return {
    ...rest,
    maxUsage: maxUsage ?? 0,
    maxUsagePerUser: maxUsagePerUser ?? 1,
    discount: {
      type: discountType,
      value: discountValue,
      ...(discountType === 'PERCENTAGE' && maxDiscountAmount !== undefined ? { maxDiscountAmount } : {}),
    },
  };
}

function mapAddress(dto: AddressDto): Address { return { ...dto, id: dto.id ?? '' }; }
function mapPage<T, R>(dto: PageDto<T>, mapper: (item: T) => R): PageResult<R> {
  return { content: (dto.content ?? []).map(mapper), page: dto.page ?? 0, size: dto.size ?? 20, totalElements: dto.totalElements ?? 0, totalPages: dto.totalPages ?? 0 };
}

function mapOrder(dto: Record<string, unknown>): Order {
  const mapAddressValue = (value: unknown) => mapAddress((value ?? {}) as AddressDto);
  return {
    id: String(dto.id ?? ''), orderNumber: String(dto.orderNumber ?? ''), userId: dto.userId ? String(dto.userId) : undefined,
    items: ((dto.items ?? []) as Array<Record<string, unknown>>).map((item) => ({ productId: String(item.productId ?? ''), productName: String(item.productName ?? ''), sizeOptionId: String(item.sizeOptionId ?? ''), sizeName: String(item.sizeName ?? ''), unitPrice: money(item.unitPrice as MoneyDto), quantity: Number(item.quantity ?? 0), subtotal: money(item.subtotal as MoneyDto) })),
    status: String(dto.status ?? ''), shippingAddress: mapAddressValue(dto.shippingAddress), billingAddress: mapAddressValue(dto.billingAddress),
    subtotal: money(dto.subtotal as MoneyDto), discountAmount: money(dto.discountAmount as MoneyDto), shippingCost: money(dto.shippingCost as MoneyDto), totalAmount: money(dto.totalAmount as MoneyDto),
    couponCode: dto.couponCode ? String(dto.couponCode) : undefined, cargoTrackingLink: dto.cargoTrackingLink ? String(dto.cargoTrackingLink) : undefined,
    cargoCompany: dto.cargoCompany ? String(dto.cargoCompany) : undefined, giftWrapping: Boolean(dto.giftWrapping), giftNote: dto.giftNote ? String(dto.giftNote) : undefined, notes: dto.notes ? String(dto.notes) : undefined,
    statusHistory: ((dto.statusHistory ?? []) as Array<Record<string, unknown>>).map((item) => ({ fromStatus: item.fromStatus ? String(item.fromStatus) : undefined, toStatus: String(item.toStatus ?? ''), changedAt: String(item.changedAt ?? ''), note: item.note ? String(item.note) : undefined })),
    paymentDueDate: String(dto.paymentDueDate ?? ''), createdAt: String(dto.createdAt ?? ''), updatedAt: String(dto.updatedAt ?? ''),
  };
}

function mapAdminOrder(dto: Record<string, unknown>): AdminOrder {
  return { ...mapOrder(dto), guest: (dto.guest ?? undefined) as AdminOrder['guest'], nextStatuses: (dto.nextStatuses ?? []) as string[], latestEmail: (dto.latestEmail ?? undefined) as AdminOrder['latestEmail'], legalAcceptance: dto.legalAcceptance as AdminOrder['legalAcceptance'] };
}

function queryString(params: object): string {
  const query = new URLSearchParams();
  Object.entries(params as Record<string, string | number | boolean | undefined>).forEach(([key, value]) => { if (value !== undefined && value !== '') query.set(key, String(value)); });
  const result = query.toString();
  return result ? `?${result}` : '';
}

export function createHttpServices(environment: RuntimeEnvironment): MiranneServices {
  const client = new HttpClient(environment);
  const productCache = new Map<string, Product>();
  const oauth = environment.config.oauth[environment.shell];
  const json = (value: unknown) => JSON.stringify(value);

  /** Bot korumalı istek (backend: HumanCheckConfig). Koruma backend'de kapalıysa site anahtarı boş gelir, token gerekmez. */
  const requestAsHuman = async <T>(path: string, body: unknown): Promise<T> => {
    const { siteKey } = await client.request<{ siteKey: string }>('/api/v1/human-check', { authenticated: false });
    const headers = siteKey ? { 'X-Human-Check-Token': await requestHumanToken(siteKey) } : undefined;
    return client.request<T>(path, { method: 'POST', authenticated: false, headers, body: json(body) });
  };

  const remember = (products: Product[]) => { products.forEach((product) => productCache.set(product.id, product)); return products; };

  const CATEGORIES_PATH = '/api/v1/categories/all';
  const SHIPPING_PATH = '/api/v1/orders/shipping-settings';
  const productPath = (slug: string) => `/api/v1/products/${encodeURIComponent(slug)}`;
  const cartItemPath = (productId: string, sizeOptionId: string) => `/api/v1/cart/items/${productId}/sizes/${sizeOptionId}`;
  const similarPath = (slug: string) => `${productPath(slug)}/similar`;
  const startedRequests = new Map<string, Promise<unknown>>();
  const startRequest = (path: string) => {
    const response = client.request(path, { authenticated: false });
    // Hatayı yanıtı okuyan sayfa gösterir.
    response.catch(() => undefined);
    startedRequests.set(path, response);
  };
  /** Önceden başlatılan isteğin yanıtı yalnızca bir kez kullanılır; sonraki okumalar sunucudan güncel veriyi alır. */
  const readPublic = <T>(path: string): Promise<T> => {
    const started = startedRequests.get(path);
    startedRequests.delete(path);
    return (started as Promise<T> | undefined) ?? client.request<T>(path, { authenticated: false });
  };

  const getProductsByIds = async (ids: string[]): Promise<Product[]> => {
    const groups = Array.from({ length: Math.ceil(ids.length / MAX_IDS_PER_REQUEST) }, (_, index) => ids.slice(index * MAX_IDS_PER_REQUEST, (index + 1) * MAX_IDS_PER_REQUEST));
    const loaded = await Promise.all(groups.map((group) => client.request<ProductDto[]>(`/api/v1/products/by-ids${queryString({ ids: group.join(',') })}`, { authenticated: false })));
    return remember(loaded.flat().map(mapProduct));
  };

  const cachedSize = ({ productId = '', sizeOptionId }: CartItemDto) => productCache.get(productId)?.sizes.find((size) => size.sizeOptionId === sizeOptionId);

  /** Sepet yanıtında görsel ve stok yoktur; ürün ya da ölçüsü daha önce yüklenmediyse bilgisi ayrıca istenir. */
  const mapCart = async (dto: CartDto): Promise<Cart> => {
    const items = dto.items ?? [];
    await getProductsByIds([...new Set(items.flatMap((item) => (item.productId && !cachedSize(item) ? [item.productId] : [])))]);
    return {
      id: dto.id,
      items: items.map((item) => ({
        product: productCache.get(item.productId ?? '') ?? mapProduct({ id: item.productId, slug: item.productId, name: item.productName, price: item.unitPrice, effectivePrice: item.unitPrice, stockStatus: 'IN_STOCK', stockQuantity: 1 }),
        size: cachedSize(item) ?? mapSize({ sizeOptionId: item.sizeOptionId, name: item.sizeName, stockQuantity: item.quantity }),
        quantity: item.quantity ?? 0,
      })),
      totalAmount: money(dto.totalAmount), itemCount: dto.itemCount ?? 0,
    };
  };

  const services: MiranneServices = {
    environment,
    auth: {
      isAuthenticated: () => Boolean(authSession.getTokens()?.accessToken),
      onSessionExpired: (listener) => client.onSessionExpired(listener),
      async beginLogin(returnTo = '/') {
        const verifier = randomUrlSafe(); const state = randomUrlSafe(24); const challenge = await createPkceChallenge(verifier);
        authSession.setPkce({ verifier, state, returnTo });
        const query = queryString({ response_type: 'code', client_id: oauth.clientId, redirect_uri: client.redirectUri(), scope: oauth.scopes.join(' '), state, code_challenge: challenge, code_challenge_method: 'S256' });
        window.location.assign(`${environment.apiBaseUrl}/oauth2/authorize${query}`);
      },
      async completeLoginCallback() {
        const params = new URLSearchParams(window.location.search); const code = params.get('code'); const state = params.get('state'); const pkce = authSession.takePkce();
        if (!code || !state || !pkce || pkce.state !== state) throw new Error('OAuth callback doğrulaması başarısız.');
        const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: client.redirectUri(), client_id: oauth.clientId, code_verifier: pkce.verifier });
        const response = await fetch(`${environment.apiBaseUrl}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!response.ok) throw new Error('Oturum tokenı alınamadı.');
        client.storeOAuthToken(await response.json() as Record<string, string | number>);
        sessionStorage.setItem('miranne.auth.returnTo', pkce.returnTo);
        return services.auth.getProfile();
      },
      async logout() {
        const token = authSession.getTokens()?.refreshToken;
        if (token) {
          const body = new URLSearchParams({ token, token_type_hint: 'refresh_token', client_id: oauth.clientId });
          await fetch(`${environment.apiBaseUrl}/oauth2/revoke`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }).catch(() => undefined);
        }
        authSession.clearTokens();
      },
      register: async (payload) => mapUser(await requestAsHuman<UserDto>('/api/v1/auth/register', { firstName: payload.firstName, lastName: payload.lastName, email: payload.email, phone: payload.phone, password: payload.password, privacyVersion: payload.privacyVersion })),
      forgotPassword: async (email) => { await requestAsHuman('/api/v1/auth/password/forgot', { email }); },
      resetPassword: async (token, newPassword) => { await client.request('/api/v1/auth/password/reset', { method: 'POST', authenticated: false, body: json({ token, newPassword }) }); },
      sendVerificationCode: async (email) => { await requestAsHuman('/api/v1/auth/email-verification', { email }); },
      verifyEmail: async (email, code) => { await client.request('/api/v1/auth/email-verification/confirm', { method: 'POST', authenticated: false, body: json({ email, verificationCode: code }) }); },
      getProfile: async () => mapUser(await client.request<UserDto>('/api/v1/users/me')),
      updateProfile: async (payload) => mapUser(await client.request<UserDto>('/api/v1/users/me', { method: 'PUT', body: json(payload) })),
      changePassword: async (currentPassword, newPassword) => { await client.request('/api/v1/users/me/password', { method: 'PUT', body: json({ currentPassword, newPassword }) }); },
    },
    catalog: {
      // Eski bağlantıdaki ürün ID'si önce belirtece çevrilir (utils/legacyRoutes.ts); onunla istek yapılmaz.
      startLoading: (productSlug) => [CATEGORIES_PATH, SHIPPING_PATH, ...(productSlug && !isUuid(productSlug) ? [productPath(productSlug), similarPath(productSlug)] : [])].forEach(startRequest),
      getProducts: async (query = {}) => {
        const result = mapPage(await client.request<PageDto<ProductDto>>(`/api/v1/products${queryString(query)}`, { authenticated: false }), mapProduct);
        remember(result.content);
        return result;
      },
      getProduct: async (slug) => {
        const product = mapProduct(await readPublic<ProductDto>(productPath(slug)));
        remember([product]);
        return product;
      },
      getLoadedProduct: (slug) => [...productCache.values()].find((product) => product.slug === slug),
      getProductsByIds,
      getSimilarProducts: async (slug) => remember((await readPublic<ProductDto[]>(similarPath(slug))).map(mapProduct)),
      getCategories: async () => (await readPublic<CategoryDto[]>(CATEGORIES_PATH)).map(mapCategory),
    },
    cart: {
      get: async () => mapCart(await client.request<CartDto>('/api/v1/cart')),
      add: async (productId, sizeOptionId, quantity) => mapCart(await client.request<CartDto>('/api/v1/cart/items', { method: 'POST', body: json({ productId, sizeOptionId, quantity }) })),
      update: async (productId, sizeOptionId, quantity) => mapCart(await client.request<CartDto>(cartItemPath(productId, sizeOptionId), { method: 'PUT', body: json({ quantity }) })),
      remove: async (productId, sizeOptionId) => mapCart(await client.request<CartDto>(cartItemPath(productId, sizeOptionId), { method: 'DELETE' })),
      clear: async () => { await client.request('/api/v1/cart', { method: 'DELETE' }); },
    },
    profile: {
      getAddresses: async () => (await client.request<AddressDto[]>('/api/v1/users/me/addresses')).map(mapAddress),
      addAddress: async (input) => mapAddress(await client.request<AddressDto>('/api/v1/users/me/addresses', { method: 'POST', body: json(input) })),
      updateAddress: async (id, input) => mapAddress(await client.request<AddressDto>(`/api/v1/users/me/addresses/${id}`, { method: 'PUT', body: json(input) })),
      deleteAddress: async (id) => { await client.request(`/api/v1/users/me/addresses/${id}`, { method: 'DELETE' }); },
      setDefaultAddress: async (id) => { await client.request(`/api/v1/users/me/addresses/${id}/default`, { method: 'PATCH' }); },
    },
    favorites: {
      list: async (page = 0, size = 20) => {
        const result = mapPage(await client.request<PageDto<ProductDto>>(`/api/v1/favorites${queryString({ page, size })}`), mapProduct);
        remember(result.content);
        return result;
      },
      add: async (productId) => { await client.request(`/api/v1/favorites/${productId}`, { method: 'POST' }); },
      remove: async (productId) => { await client.request(`/api/v1/favorites/${productId}`, { method: 'DELETE' }); },
      productIds: async () => client.request<string[]>('/api/v1/favorites/product-ids'),
    },
    reviews: {
      list: async (productId, page, size) => client.request<ProductReviews>(`/api/v1/products/${productId}/reviews${queryString({ page, size })}`, { authenticated: false }),
      getOwn: async (productId) => {
        const { canReview, review } = await client.request<{ canReview: boolean; review?: OwnReview | null }>(`/api/v1/reviews/mine${queryString({ productId })}`);
        return { canReview, review: review ?? undefined };
      },
      create: async (productId, rating, comment) => client.request<OwnReview>('/api/v1/reviews', { method: 'POST', body: json({ productId, rating, comment }) }),
      remove: async (id) => { await client.request(`/api/v1/reviews/${id}`, { method: 'DELETE' }); },
    },
    orders: {
      list: async (page = 0, size = 20) => mapPage(await client.request<PageDto<Record<string, unknown>>>(`/api/v1/orders${queryString({ page, size })}`), mapOrder),
      create: async (input) => mapOrder(await client.request<Record<string, unknown>>('/api/v1/orders', { method: 'POST', body: json(input) })),
      sendGuestVerificationCode: async (email) => { await requestAsHuman('/api/v1/orders/guest/email-verification', { email }); },
      createGuest: async (input) => {
        const result = await client.request<{ order: Record<string, unknown>; checkoutToken: string; checkoutTokenExpiresAt: string }>('/api/v1/orders/guest', { method: 'POST', authenticated: false, body: json(input) });
        return { ...result, order: mapOrder(result.order) };
      },
      track: async (orderNumber, proof = {}) => mapOrder(await client.request<Record<string, unknown>>(`/api/v1/orders/track/${encodeURIComponent(orderNumber)}`, { authenticated: false, headers: { ...(proof.checkoutToken ? { 'X-Checkout-Token': proof.checkoutToken } : {}), ...(proof.email ? { 'X-Guest-Email': proof.email } : {}) } })),
      getBankTransfer: async () => client.request<BankTransferDetails>('/api/v1/orders/bank-transfer', { authenticated: false }),
      getShippingSettings: async () => mapShippingSettings(await readPublic<ShippingSettingsDto>(SHIPPING_PATH)),
    },
    store: {
      getInfo: async () => client.request<StoreInfo>('/api/v1/store/info', { authenticated: false }),
      getLegalText: async (type) => client.request<LegalText>(`/api/v1/store/legal-texts/${type}`, { authenticated: false }),
    },
    coupons: {
      list: async () => (await client.request<CustomerCouponDto[]>('/api/v1/coupons')).map((dto) => ({ ...dto, ...mapDiscount(dto) })),
      validate: async (code, orderTotal, productCount, categoryIds) => client.request('/api/v1/coupons/validate', { method: 'POST', body: json({ code, orderTotal, productCount, categoryIds }) }),
    },
    admin: {
      getDashboard: async () => client.request<DashboardStats>('/api/v1/admin/dashboard/stats'),
      searchUsers: async (query = {}) => mapPage(await client.request<PageDto<UserDto>>(`/api/v1/admin/users${queryString(query)}`), mapUser),
      getUser: async (id) => mapUser(await client.request<UserDto>(`/api/v1/admin/users/${id}`)),
      searchProducts: async (query = {}) => mapPage(await client.request<PageDto<ProductDto>>(`/api/v1/admin/products${queryString(query)}`), mapProduct),
      getProduct: async (id) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}`)),
      createProduct: async (input) => {
        if (!input.image) throw new Error('Ürün görseli zorunludur.');
        const { image, ...data } = input;
        const body = new FormData();
        body.append('data', new Blob([json(data)], { type: 'application/json' }));
        await appendImage(body, 'image', image);
        return mapProduct(await client.request<ProductDto>('/api/v1/admin/products', { method: 'POST', body }));
      },
      updateProduct: async (id, input) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}`, { method: 'PUT', body: json(input) })),
      deleteProduct: async (id) => { await client.request(`/api/v1/admin/products/${id}`, { method: 'DELETE' }); },
      setProductFeatured: async (id, featured) => { await client.request(`/api/v1/admin/products/${id}/featured`, { method: 'PATCH', body: json({ featured }) }); },
      updateStock: async (id, sizes, expectedStockBySize, status) => { await client.request(`/api/v1/admin/products/${id}/stock`, { method: 'PATCH', body: json({ ...sizes, expectedStockBySize, status }) }); return services.admin.getProduct(id); },
      uploadProductImage: async (id, file, altText) => { const body = new FormData(); await appendImage(body, 'file', file); await client.request(`/api/v1/admin/products/${id}/images${queryString({ altText })}`, { method: 'POST', body }); return services.admin.getProduct(id); },
      deleteProductImage: async (id, imageId) => { await client.request(`/api/v1/admin/products/${id}/images/${imageId}`, { method: 'DELETE' }); },
      setPrimaryImage: async (id, imageId) => { await client.request(`/api/v1/admin/products/${id}/images/${imageId}/primary`, { method: 'PATCH' }); return services.admin.getProduct(id); },
      updateImageAltText: async (id, imageId, altText) => { await client.request(`/api/v1/admin/products/${id}/images/${imageId}/alt-text`, { method: 'PATCH', body: json({ altText }) }); return services.admin.getProduct(id); },
      reorderImages: async (id, imageIds) => { await client.request(`/api/v1/admin/products/${id}/images/reorder`, { method: 'PUT', body: json({ imageIds }) }); return services.admin.getProduct(id); },
      getSizeGroups: async () => client.request<SizeGroup[]>('/api/v1/admin/size-groups'),
      createSizeGroup: async (input) => client.request('/api/v1/admin/size-groups', { method: 'POST', body: json(input) }),
      updateSizeGroup: async (id, input) => client.request(`/api/v1/admin/size-groups/${id}`, { method: 'PUT', body: json(input) }),
      deleteSizeGroup: async (id) => { await client.request(`/api/v1/admin/size-groups/${id}`, { method: 'DELETE' }); },
      getCategories: async () => {
        const categories = (await client.request<CategoryDto[]>('/api/v1/admin/categories')).map(mapCategory);
        return categories.filter((item) => !item.parentId).flatMap((root) => [root, ...categories.filter((item) => item.parentId === root.id)]);
      },
      setCategoryFeatured: async (id, featured) => { await client.request(`/api/v1/admin/categories/${id}/featured`, { method: 'PATCH', body: json({ featured }) }); },
      createCategory: async (input: CategoryInput) => client.request('/api/v1/admin/categories', { method: 'POST', body: await categoryRequest(input) }),
      updateCategory: async (id, input: CategoryInput) => client.request(`/api/v1/admin/categories/${id}`, { method: 'PUT', body: await categoryRequest(input) }),
      deleteCategory: async (id) => { await client.request(`/api/v1/admin/categories/${id}`, { method: 'DELETE' }); },
      searchOrders: async (query = {}) => mapPage(await client.request<PageDto<Record<string, unknown>>>(`/api/v1/admin/orders${queryString(query)}`), mapAdminOrder),
      getOrder: async (id) => mapAdminOrder(await client.request<Record<string, unknown>>(`/api/v1/admin/orders/${id}`)),
      updateOrderStatus: async (id, status, note) => { await client.request(`/api/v1/admin/orders/${id}/status`, { method: 'PATCH', body: json({ status, note }) }); return services.admin.getOrder(id); },
      setCargo: async (id, cargoCompany, trackingLink) => { await client.request(`/api/v1/admin/orders/${id}/cargo`, { method: 'PATCH', body: json({ cargoCompany, trackingLink }) }); return services.admin.getOrder(id); },
      retryOrderEmail: async (id) => { await client.request(`/api/v1/admin/orders/${id}/email/retry`, { method: 'POST' }); return services.admin.getOrder(id); },
      confirmOrderEmail: async (id, note) => { await client.request(`/api/v1/admin/orders/${id}/email/confirmation`, { method: 'POST', body: json({ note }) }); return services.admin.getOrder(id); },
      updateShippingSettings: async ({ fee, freeThreshold, notice }) => mapShippingSettings(await client.request<ShippingSettingsDto>('/api/v1/admin/shipping-settings', { method: 'PUT', body: json({ fee, freeShippingThreshold: freeThreshold, notice }) })),
      getStoreInfo: async () => client.request<AdminStoreInfo>('/api/v1/admin/store/info'),
      updateStoreInfo: async (input) => client.request<AdminStoreInfo>('/api/v1/admin/store/info', { method: 'PUT', body: storeInfoRequest(input) }),
      updateLegalText: async (type, body) => client.request<LegalText>(`/api/v1/admin/store/legal-texts/${type}`, { method: 'PUT', body: json({ body }) }),
      searchAuditLog: async (query = {}) => mapPage(await client.request<PageDto<AuditEntry>>(`/api/v1/admin/audit-log${queryString(query)}`), (entry) => entry),
      searchReviews: async (query) => client.request<PageResult<AdminReview>>(`/api/v1/admin/reviews${queryString(query)}`),
      approveReview: async (id) => { await client.request(`/api/v1/admin/reviews/${id}/approve`, { method: 'POST' }); },
      rejectReview: async (id, reason) => { await client.request(`/api/v1/admin/reviews/${id}/reject`, { method: 'POST', body: json({ reason }) }); },
      searchCoupons: async (query = {}) => mapPage(await client.request<PageDto<CouponDto>>(`/api/v1/admin/coupons${queryString(query)}`), mapCoupon),
      getCoupon: async (id) => mapCoupon(await client.request<CouponDto>(`/api/v1/admin/coupons/${id}`)),
      createCoupon: async (input: CouponInput) => mapCoupon(await client.request<CouponDto>('/api/v1/admin/coupons', { method: 'POST', body: json(couponRequest(input)) })),
      updateCoupon: async (id, input: CouponInput) => mapCoupon(await client.request<CouponDto>(`/api/v1/admin/coupons/${id}`, { method: 'PUT', body: json(couponRequest(input)) })),
      getCouponAssignments: async (id) => client.request<CouponAssignment[]>(`/api/v1/admin/coupons/${id}/assignments`),
      assignCoupon: async (id, userIds) => { await client.request(`/api/v1/admin/coupons/${id}/assignments`, { method: 'POST', body: json({ userIds }) }); },
      revokeCoupon: async (id, userId) => { await client.request(`/api/v1/admin/coupons/${id}/assignments/${userId}`, { method: 'DELETE' }); },
    },
  };
  return services;
}
