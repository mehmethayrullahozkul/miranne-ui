import type { RuntimeEnvironment } from '../config/runtimeConfig';
import type { Address, Cart, Category, Coupon, DashboardStats, Money, Order, PageResult, Payment, Product, User } from '../models';
import { authSession, createPkceChallenge, randomUrlSafe } from './authSession';
import type { CategoryInput, CouponInput, MiranneServices, ProductInput } from './contracts';
import { HttpClient } from './httpClient';

interface MoneyDto { amount?: number; currency?: string }
interface ImageDto { id?: string; url?: string; altText?: string; displayOrder?: number; isPrimary?: boolean }
interface ProductDto { id?: string; name?: string; slug?: string; description?: string; sku?: string; price?: MoneyDto; effectivePrice?: MoneyDto; discountPercentage?: number; stockStatus?: Product['stockStatus']; stockQuantity?: number; categoryId?: string; images?: ImageDto[]; active?: boolean; featured?: boolean }
interface CategoryDto { id?: string; name?: string; slug?: string; parentId?: string; imageUrl?: string; displayOrder?: number; active?: boolean }
interface UserDto { id?: string; email?: string; firstName?: string; lastName?: string; phone?: string; role?: User['role']; enabled?: boolean; createdAt?: string }
interface AddressDto extends Omit<Address, 'id'> { id?: string }
interface CartItemDto { productId?: string; productName?: string; unitPrice?: MoneyDto; quantity?: number; subtotal?: MoneyDto }
interface CartDto { id?: string; items?: CartItemDto[]; totalAmount?: MoneyDto; itemCount?: number }
interface PageDto<T> { content?: T[]; page?: number; size?: number; totalElements?: number; totalPages?: number }

const money = (dto?: MoneyDto): Money => ({ amount: Number(dto?.amount ?? 0), currency: dto?.currency ?? 'TRY' });

function mapProduct(dto: ProductDto): Product {
  const images = (dto.images ?? []).map((image, index) => ({
    id: image.id ?? `${dto.id}-image-${index}`, url: image.url ?? '/images/gorsel_2.png', altText: image.altText ?? dto.name ?? '',
    displayOrder: image.displayOrder ?? index, isPrimary: image.isPrimary ?? index === 0,
  }));
  const listPrice = money(dto.price);
  const effectivePrice = money(dto.effectivePrice ?? dto.price);
  return {
    id: dto.id ?? '', slug: dto.slug ?? dto.id ?? '', name: dto.name ?? '', description: dto.description ?? '', sku: dto.sku ?? '',
    category: dto.categoryId ?? '', categoryId: dto.categoryId ?? '', price: effectivePrice.amount,
    originalPrice: effectivePrice.amount < listPrice.amount ? listPrice.amount : undefined, currency: effectivePrice.currency,
    imageUrl: images.find((image) => image.isPrimary)?.url ?? images[0]?.url ?? '/images/gorsel_2.png', images,
    featured: dto.featured ?? false, active: dto.active ?? true, stockStatus: dto.stockStatus ?? 'OUT_OF_STOCK', stockQuantity: dto.stockQuantity ?? 0,
  };
}

function mapCategory(dto: CategoryDto): Category {
  return { id: dto.id ?? '', label: dto.name ?? '', slug: dto.slug ?? dto.id ?? '', parentId: dto.parentId, imageUrl: dto.imageUrl, active: dto.active ?? true, displayOrder: dto.displayOrder ?? 0 };
}

function mapUser(dto: UserDto): User {
  return { id: dto.id ?? '', email: dto.email ?? '', firstName: dto.firstName ?? '', lastName: dto.lastName ?? '', phone: dto.phone ?? '', role: dto.role ?? 'CUSTOMER', enabled: dto.enabled ?? true, createdAt: dto.createdAt };
}

function mapAddress(dto: AddressDto): Address { return { ...dto, id: dto.id ?? '' }; }
function mapPage<T, R>(dto: PageDto<T>, mapper: (item: T) => R): PageResult<R> {
  return { content: (dto.content ?? []).map(mapper), page: dto.page ?? 0, size: dto.size ?? 20, totalElements: dto.totalElements ?? 0, totalPages: dto.totalPages ?? 0 };
}

function mapOrder(dto: Record<string, unknown>): Order {
  const mapAddressValue = (value: unknown) => mapAddress((value ?? {}) as AddressDto);
  return {
    id: String(dto.id ?? ''), orderNumber: String(dto.orderNumber ?? ''), userId: dto.userId ? String(dto.userId) : undefined,
    items: ((dto.items ?? []) as Array<Record<string, unknown>>).map((item) => ({ productId: String(item.productId ?? ''), productName: String(item.productName ?? ''), unitPrice: money(item.unitPrice as MoneyDto), quantity: Number(item.quantity ?? 0), subtotal: money(item.subtotal as MoneyDto) })),
    status: String(dto.status ?? ''), shippingAddress: mapAddressValue(dto.shippingAddress), billingAddress: mapAddressValue(dto.billingAddress),
    subtotal: money(dto.subtotal as MoneyDto), discountAmount: money(dto.discountAmount as MoneyDto), shippingCost: money(dto.shippingCost as MoneyDto), totalAmount: money(dto.totalAmount as MoneyDto),
    couponCode: dto.couponCode ? String(dto.couponCode) : undefined, paymentStatus: String(dto.paymentStatus ?? ''), cargoTrackingLink: dto.cargoTrackingLink ? String(dto.cargoTrackingLink) : undefined,
    cargoCompany: dto.cargoCompany ? String(dto.cargoCompany) : undefined, giftWrapping: Boolean(dto.giftWrapping), giftNote: dto.giftNote ? String(dto.giftNote) : undefined, notes: dto.notes ? String(dto.notes) : undefined,
    statusHistory: ((dto.statusHistory ?? []) as Array<Record<string, unknown>>).map((item) => ({ fromStatus: item.fromStatus ? String(item.fromStatus) : undefined, toStatus: String(item.toStatus ?? ''), changedAt: String(item.changedAt ?? ''), changedBy: item.changedBy ? String(item.changedBy) : undefined, note: item.note ? String(item.note) : undefined })),
    createdAt: String(dto.createdAt ?? ''), updatedAt: String(dto.updatedAt ?? ''),
  };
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

  const getProducts: MiranneServices['catalog']['getProducts'] = async (query = {}) => {
    const result = mapPage(await client.request<PageDto<ProductDto>>(`/api/v1/products${queryString(query)}`, { authenticated: false }), mapProduct);
    result.content.forEach((product) => productCache.set(product.id, product));
    return result;
  };

  const mapCart = (dto: CartDto): Cart => ({
    id: dto.id,
    items: (dto.items ?? []).map((item) => ({
      product: productCache.get(item.productId ?? '') ?? mapProduct({ id: item.productId, slug: item.productId, name: item.productName, price: item.unitPrice, effectivePrice: item.unitPrice, stockStatus: 'IN_STOCK', stockQuantity: 1 }),
      quantity: item.quantity ?? 0,
    })),
    totalAmount: money(dto.totalAmount), itemCount: dto.itemCount ?? 0,
  });

  const services: MiranneServices = {
    environment,
    auth: {
      isAuthenticated: () => Boolean(authSession.getTokens()?.accessToken),
      async beginLogin(returnTo = '/') {
        const verifier = randomUrlSafe(); const state = randomUrlSafe(24); const challenge = await createPkceChallenge(verifier);
        authSession.setPkce({ verifier, state, returnTo });
        const query = queryString({ response_type: 'code', client_id: oauth.clientId, redirect_uri: client.redirectUri(), scope: oauth.scopes.join(' '), state, code_challenge: challenge, code_challenge_method: 'S256' });
        window.location.assign(`${environment.config.api.baseUrl}/oauth2/authorize${query}`);
      },
      async completeLoginCallback() {
        const params = new URLSearchParams(window.location.search); const code = params.get('code'); const state = params.get('state'); const pkce = authSession.takePkce();
        if (!code || !state || !pkce || pkce.state !== state) throw new Error('OAuth callback doğrulaması başarısız.');
        const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: client.redirectUri(), client_id: oauth.clientId, code_verifier: pkce.verifier });
        const response = await fetch(`${environment.config.api.baseUrl}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!response.ok) throw new Error('Oturum tokenı alınamadı.');
        client.storeOAuthToken(await response.json() as Record<string, string | number>);
        sessionStorage.setItem('miranne.auth.returnTo', pkce.returnTo);
        return services.auth.getProfile();
      },
      async logout() {
        const token = authSession.getTokens()?.refreshToken;
        if (token) {
          const body = new URLSearchParams({ token, token_type_hint: 'refresh_token', client_id: oauth.clientId });
          await fetch(`${environment.config.api.baseUrl}/oauth2/revoke`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }).catch(() => undefined);
        }
        authSession.clearTokens();
      },
      register: async (payload) => mapUser(await client.request<UserDto>('/api/v1/auth/register', { method: 'POST', authenticated: false, body: json({ firstName: payload.firstName, lastName: payload.lastName, email: payload.email, phone: payload.phone, password: payload.password }) })),
      forgotPassword: async (email) => { await client.request('/api/v1/auth/password/forgot', { method: 'POST', authenticated: false, body: json({ email }) }); },
      resetPassword: async (token, newPassword) => { await client.request('/api/v1/auth/password/reset', { method: 'POST', authenticated: false, body: json({ token, newPassword }) }); },
      getProfile: async () => mapUser(await client.request<UserDto>('/api/v1/users/me')),
      updateProfile: async (payload) => mapUser(await client.request<UserDto>('/api/v1/users/me', { method: 'PUT', body: json(payload) })),
      changePassword: async (currentPassword, newPassword) => { await client.request('/api/v1/users/me/password', { method: 'PUT', body: json({ currentPassword, newPassword }) }); },
    },
    catalog: {
      getProducts,
      async getProduct(slug) { const product = mapProduct(await client.request<ProductDto>(`/api/v1/products/${encodeURIComponent(slug)}`, { authenticated: false })); productCache.set(product.id, product); return product; },
      async getCategories() { return (await client.request<CategoryDto[]>('/api/v1/categories', { authenticated: false })).map(mapCategory); },
      async getCategory(id) { return mapCategory(await client.request<CategoryDto>(`/api/v1/categories/${id}`, { authenticated: false })); },
      async getSubcategories(id) { return (await client.request<CategoryDto[]>(`/api/v1/categories/${id}/subcategories`, { authenticated: false })).map(mapCategory); },
    },
    cart: {
      get: async () => mapCart(await client.request<CartDto>('/api/v1/cart')),
      add: async (productId, quantity) => mapCart(await client.request<CartDto>('/api/v1/cart/items', { method: 'POST', body: json({ productId, quantity }) })),
      update: async (productId, quantity) => mapCart(await client.request<CartDto>(`/api/v1/cart/items/${productId}`, { method: 'PUT', body: json({ quantity }) })),
      remove: async (productId) => mapCart(await client.request<CartDto>(`/api/v1/cart/items/${productId}`, { method: 'DELETE' })),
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
      list: async (page = 0, size = 20) => mapPage(await client.request<PageDto<ProductDto>>(`/api/v1/favorites${queryString({ page, size })}`), mapProduct),
      add: async (productId) => { await client.request(`/api/v1/favorites/${productId}`, { method: 'POST' }); },
      remove: async (productId) => { await client.request(`/api/v1/favorites/${productId}`, { method: 'DELETE' }); },
      check: async (productId) => client.request<boolean>(`/api/v1/favorites/${productId}/check`),
    },
    orders: {
      list: async (page = 0, size = 20) => mapPage(await client.request<PageDto<Record<string, unknown>>>(`/api/v1/orders${queryString({ page, size })}`), mapOrder),
      create: async (input) => mapOrder(await client.request<Record<string, unknown>>('/api/v1/orders', { method: 'POST', body: json(input) })),
      createGuest: async (input) => mapOrder(await client.request<Record<string, unknown>>('/api/v1/orders/guest', { method: 'POST', authenticated: false, body: json(input) })),
      track: async (orderNumber) => mapOrder(await client.request<Record<string, unknown>>(`/api/v1/orders/track/${encodeURIComponent(orderNumber)}`, { authenticated: false })),
    },
    coupons: { validate: async (code, orderTotal, productCount, categoryIds) => client.request('/api/v1/coupons/validate', { method: 'POST', body: json({ code, orderTotal, productCount, categoryIds }) }) },
    payments: {
      initialize: async (input) => client.request<string>('/api/v1/payments/initialize', { method: 'POST', headers: input.checkoutToken ? { 'X-Checkout-Token': input.checkoutToken } : undefined, body: json(input) }),
      getByOrderId: async (orderId) => client.request<Payment>(`/api/v1/payments/orders/${orderId}`),
    },
    admin: {
      getDashboard: async () => client.request<DashboardStats>('/api/v1/admin/dashboard/stats'),
      searchUsers: async (query = {}) => mapPage(await client.request<PageDto<UserDto>>(`/api/v1/admin/users${queryString(query)}`), mapUser),
      getUser: async (id) => mapUser(await client.request<UserDto>(`/api/v1/admin/users/${id}`)),
      searchProducts: getProducts,
      getProduct: async (id) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}`)),
      createProduct: async (input) => mapProduct(await client.request<ProductDto>('/api/v1/admin/products', { method: 'POST', body: json(input) })),
      updateProduct: async (id, input) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}`, { method: 'PUT', body: json(input) })),
      deleteProduct: async (id) => { await client.request(`/api/v1/admin/products/${id}`, { method: 'DELETE' }); },
      updateStock: async (id, quantity, status) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}/stock`, { method: 'PATCH', body: json({ quantity, status }) })),
      uploadProductImage: async (id, file, altText) => { const body = new FormData(); body.append('file', file); return mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}/images${queryString({ altText })}`, { method: 'POST', body })); },
      deleteProductImage: async (id, imageId) => { await client.request(`/api/v1/admin/products/${id}/images/${imageId}`, { method: 'DELETE' }); },
      setPrimaryImage: async (id, imageId) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}/images/${imageId}/primary`, { method: 'PATCH' })),
      reorderImages: async (id, imageIds) => mapProduct(await client.request<ProductDto>(`/api/v1/admin/products/${id}/images/reorder`, { method: 'PUT', body: json({ imageIds }) })),
      getCategories: async () => services.catalog.getCategories(),
      getCategory: async (id) => client.request(`/api/v1/admin/categories/${id}`),
      createCategory: async (input: CategoryInput) => client.request('/api/v1/admin/categories', { method: 'POST', body: json(input) }),
      updateCategory: async (id, input: CategoryInput) => client.request(`/api/v1/admin/categories/${id}`, { method: 'PUT', body: json(input) }),
      deleteCategory: async (id) => { await client.request(`/api/v1/admin/categories/${id}`, { method: 'DELETE' }); },
      searchOrders: async (query = {}) => mapPage(await client.request<PageDto<Record<string, unknown>>>(`/api/v1/admin/orders${queryString(query)}`), mapOrder),
      getOrder: async (id) => mapOrder(await client.request<Record<string, unknown>>(`/api/v1/admin/orders/${id}`)),
      updateOrderStatus: async (id, status, note) => mapOrder(await client.request<Record<string, unknown>>(`/api/v1/admin/orders/${id}/status`, { method: 'PATCH', body: json({ status, note }) })),
      setCargo: async (id, cargoCompany, trackingLink) => mapOrder(await client.request<Record<string, unknown>>(`/api/v1/admin/orders/${id}/cargo`, { method: 'PATCH', body: json({ cargoCompany, trackingLink }) })),
      searchCoupons: async (query = {}) => mapPage(await client.request<PageDto<Coupon>>(`/api/v1/admin/coupons${queryString(query)}`), (item) => item),
      createCoupon: async (input: CouponInput) => client.request<Coupon>('/api/v1/admin/coupons', { method: 'POST', body: json(input) }),
      updateCoupon: async (id, input: CouponInput) => client.request<Coupon>(`/api/v1/admin/coupons/${id}`, { method: 'PUT', body: json(input) }),
      deactivateCoupon: async (id) => { await client.request(`/api/v1/admin/coupons/${id}`, { method: 'DELETE' }); },
      getCouponAssignments: async (id) => client.request<unknown[]>(`/api/v1/admin/coupons/${id}/assignments`),
      assignCoupon: async (id, userIds) => { await client.request(`/api/v1/admin/coupons/${id}/assignments`, { method: 'POST', body: json({ userIds }) }); },
      revokeCoupon: async (id, userId) => { await client.request(`/api/v1/admin/coupons/${id}/assignments/${userId}`, { method: 'DELETE' }); },
    },
  };
  return services;
}
