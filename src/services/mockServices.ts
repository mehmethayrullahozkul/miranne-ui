import type { RuntimeEnvironment } from '../config/runtimeConfig';
import { categories as seedCategories, products as seedProducts } from '../mocks/mockData';
import type { Address, Cart, Coupon, DashboardStats, Order, PageResult, Product, User } from '../models';
import { authSession } from './authSession';
import type { MiranneServices } from './contracts';

const STORAGE_KEY = 'miranne.mock.state.v2';
const TRY = { amount: 0, currency: 'TRY' } as const;

interface MockState {
  products: Product[];
  categories: typeof seedCategories;
  users: User[];
  addresses: Address[];
  carts: Record<string, Array<{ productId: string; quantity: number }>>;
  favorites: Record<string, string[]>;
  orders: Order[];
  coupons: Coupon[];
}

const customer: User = { id: '10000000-0000-0000-0000-000000000001', firstName: 'Miranne', lastName: 'Üyesi', email: 'uye@miranne.com', phone: '+905551234567', role: 'CUSTOMER', enabled: true, createdAt: new Date().toISOString() };
const admin: User = { id: '10000000-0000-0000-0000-000000000002', firstName: 'Miranne', lastName: 'Yöneticisi', email: 'admin@miranne.com', phone: '+905551234568', role: 'ADMIN', enabled: true, createdAt: new Date().toISOString() };

function initialState(): MockState {
  return {
    products: structuredClone(seedProducts), categories: structuredClone(seedCategories.filter((item) => item.id !== 'all')),
    users: [customer, admin],
    addresses: [{ id: 'address-home', title: 'Ev', fullName: 'Miranne Üyesi', phone: customer.phone, city: 'İstanbul', district: 'Kadıköy', neighborhood: 'Moda', addressLine: 'Moda Caddesi No: 15', postalCode: '34710', isDefault: true }],
    carts: { guest: [] }, favorites: {}, orders: [],
    coupons: [{ id: 'coupon-welcome', code: 'MIRANNE10', description: 'İlk sipariş indirimi', discountType: 'PERCENTAGE', discountValue: 10, active: true, currentUsageCount: 0, maxTotalUsage: 100, assignmentType: 'ALL_USERS' }],
  };
}

function load(): MockState {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as MockState ?? initialState(); } catch { return initialState(); }
}
function save(state: MockState) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function wait<T>(value: T, delay = 180): Promise<T> { return new Promise((resolve) => window.setTimeout(() => resolve(structuredClone(value)), delay)); }
function page<T>(items: T[], pageNumber = 0, size = 20): PageResult<T> { const start = pageNumber * size; return { content: items.slice(start, start + size), page: pageNumber, size, totalElements: items.length, totalPages: Math.ceil(items.length / size) }; }
function currentUser(environment: RuntimeEnvironment): User { return environment.shell === 'admin' ? admin : customer; }
function currentKey(environment: RuntimeEnvironment): string { return authSession.getTokens() ? currentUser(environment).id : 'guest'; }
function cartFromState(state: MockState, environment: RuntimeEnvironment): Cart {
  const items = (state.carts[currentKey(environment)] ?? []).flatMap((entry) => { const product = state.products.find((item) => item.id === entry.productId); return product ? [{ product, quantity: entry.quantity }] : []; });
  return { id: currentKey(environment), items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0), totalAmount: { amount: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), currency: 'TRY' } };
}

export function createMockServices(environment: RuntimeEnvironment): MiranneServices {
  const mutateCart = async (productId: string, quantity: number, mode: 'add' | 'set' | 'remove') => {
    const state = load(); const key = currentKey(environment); const cart = state.carts[key] ?? []; const existing = cart.find((item) => item.productId === productId);
    if (mode === 'remove' || quantity <= 0) state.carts[key] = cart.filter((item) => item.productId !== productId);
    else if (existing) existing.quantity = mode === 'add' ? existing.quantity + quantity : quantity;
    else cart.push({ productId, quantity });
    state.carts[key] = state.carts[key] ?? cart; save(state); return wait(cartFromState(state, environment));
  };

  const services: MiranneServices = {
    environment,
    auth: {
      isAuthenticated: () => Boolean(authSession.getTokens()),
      async beginLogin(returnTo = '/') {
        authSession.setTokens({ accessToken: `mock-${environment.shell}`, refreshToken: 'mock-refresh', expiresAt: Date.now() + 86_400_000, scope: environment.shell === 'admin' ? 'openid profile admin' : 'openid profile' });
        const state = load();
        if (state.carts.guest?.length) {
          const key = currentUser(environment).id; const target = state.carts[key] ?? [];
          state.carts.guest.forEach((guest) => { const found = target.find((item) => item.productId === guest.productId); if (found) found.quantity += guest.quantity; else target.push(guest); });
          state.carts[key] = target; state.carts.guest = []; save(state);
        }
        window.location.hash = returnTo.startsWith('/') ? returnTo : '/';
      },
      completeLoginCallback: async () => wait(currentUser(environment)),
      async logout() { authSession.clearTokens(); await wait(undefined); },
      async register(payload) {
        const state = load(); const user: User = { id: crypto.randomUUID(), firstName: payload.firstName, lastName: payload.lastName, email: payload.email, phone: payload.phone, role: 'CUSTOMER', enabled: true, createdAt: new Date().toISOString() };
        state.users.push(user); save(state); return wait(user);
      },
      forgotPassword: async () => wait(undefined), resetPassword: async () => wait(undefined),
      getProfile: async () => wait(currentUser(environment)),
      async updateProfile(payload) { const state = load(); const user = state.users.find((item) => item.id === currentUser(environment).id)!; Object.assign(user, payload); save(state); return wait(user); },
      changePassword: async () => wait(undefined),
    },
    catalog: {
      async getProducts(query = {}) { let items = load().products.filter((item) => item.active); if (query.keyword) { const keyword = query.keyword.toLocaleLowerCase('tr-TR'); items = items.filter((item) => `${item.name} ${item.description}`.toLocaleLowerCase('tr-TR').includes(keyword)); } if (query.categoryId) items = items.filter((item) => item.categoryId === query.categoryId); return wait(page(items, query.page, query.size)); },
      async getProduct(slug) { const item = load().products.find((product) => product.slug === slug || product.id === slug); if (!item) throw new Error('Ürün bulunamadı.'); return wait(item); },
      getCategories: async () => wait(load().categories.filter((item) => item.active)),
      async getCategory(id) { const item = load().categories.find((category) => category.id === id); if (!item) throw new Error('Kategori bulunamadı.'); return wait(item); },
      async getSubcategories(id) { return wait(load().categories.filter((item) => item.parentId === id && item.active)); },
    },
    cart: {
      get: async () => wait(cartFromState(load(), environment)), add: (id, quantity) => mutateCart(id, quantity, 'add'), update: (id, quantity) => mutateCart(id, quantity, 'set'), remove: (id) => mutateCart(id, 0, 'remove'),
      async clear() { const state = load(); state.carts[currentKey(environment)] = []; save(state); await wait(undefined); },
    },
    profile: {
      getAddresses: async () => wait(load().addresses),
      async addAddress(input) { const state = load(); const address = { ...input, id: crypto.randomUUID() }; if (address.isDefault) state.addresses.forEach((item) => { item.isDefault = false; }); state.addresses.push(address); save(state); return wait(address); },
      async updateAddress(id, input) { const state = load(); const index = state.addresses.findIndex((item) => item.id === id); const address = { ...input, id }; state.addresses[index] = address; save(state); return wait(address); },
      async deleteAddress(id) { const state = load(); state.addresses = state.addresses.filter((item) => item.id !== id); save(state); await wait(undefined); },
      async setDefaultAddress(id) { const state = load(); state.addresses.forEach((item) => { item.isDefault = item.id === id; }); save(state); await wait(undefined); },
    },
    favorites: {
      async list(pageNumber = 0, size = 20) { const state = load(); const ids = state.favorites[currentUser(environment).id] ?? []; return wait(page(state.products.filter((item) => ids.includes(item.id)), pageNumber, size)); },
      async add(id) { const state = load(); const key = currentUser(environment).id; state.favorites[key] = [...new Set([...(state.favorites[key] ?? []), id])]; save(state); await wait(undefined); },
      async remove(id) { const state = load(); const key = currentUser(environment).id; state.favorites[key] = (state.favorites[key] ?? []).filter((item) => item !== id); save(state); await wait(undefined); },
      async check(id) { return wait((load().favorites[currentUser(environment).id] ?? []).includes(id)); },
    },
    orders: {
      list: async (pageNumber = 0, size = 20) => {
        const state = load();
        const items = authSession.getTokens() ? state.orders.filter((order) => order.userId === currentUser(environment).id) : [];
        return wait(page(items, pageNumber, size));
      },
      async create(input) { const state = load(); const cart = cartFromState(state, environment); const address = state.addresses.find((item) => item.id === input.shippingAddressId) ?? state.addresses[0]; const order = createOrder(cart, address, currentUser(environment).id, input); state.orders.unshift(order); state.carts[currentKey(environment)] = []; save(state); return wait(order); },
      async createGuest(input) { const state = load(); const items = input.items.flatMap((line) => { const product = state.products.find((item) => item.id === line.productId); return product ? [{ product, quantity: line.quantity }] : []; }); const cart: Cart = { items, itemCount: items.length, totalAmount: { amount: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), currency: 'TRY' } }; const address: Address = { ...input.shippingAddress, id: crypto.randomUUID(), isDefault: false }; const order = createOrder(cart, address, undefined, input); state.orders.unshift(order); save(state); return wait(order); },
      async track(orderNumber) { const order = load().orders.find((item) => item.orderNumber === orderNumber); if (!order) throw new Error('Sipariş bulunamadı.'); return wait(order); },
    },
    coupons: { async validate(code, orderTotal) { const coupon = load().coupons.find((item) => item.active && item.code.toUpperCase() === code.toUpperCase()); if (!coupon) throw new Error('Kupon bulunamadı.'); const amount = coupon.discountType === 'PERCENTAGE' ? orderTotal * coupon.discountValue / 100 : coupon.discountValue; return wait({ code: coupon.code, discountAmount: { amount, currency: 'TRY' } }); } },
    payments: {
      async initialize(input) {
        const state = load();
        const order = state.orders.find((item) => item.id === input.orderId);
        if (!order) throw new Error('Sipariş bulunamadı.');
        const now = new Date().toISOString();
        order.statusHistory.push({ fromStatus: order.status, toStatus: 'PAYMENT_RECEIVED', changedAt: now, note: 'Mock 3D Secure onayı' });
        order.status = 'PAYMENT_RECEIVED'; order.paymentStatus = 'COMPLETED'; order.updatedAt = now; save(state);
        return wait(`<html lang="tr"><body style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#fafafa;color:#181818"><main style="max-width:420px;padding:36px;text-align:center"><div style="width:54px;height:54px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:#e7f5eb;color:#287343;font-size:28px">✓</div><h2>Miranne 3D Secure</h2><p style="color:#666;line-height:1.5">Banka doğrulaması başarıyla tamamlandı.</p></main></body></html>`);
      },
      async getByOrderId(orderId) { const order = load().orders.find((item) => item.id === orderId); return wait({ id: `payment-${orderId}`, orderId, amount: order?.totalAmount ?? TRY, status: order?.paymentStatus ?? 'PENDING', paymentMethod: 'CARD', paidAt: order?.paymentStatus === 'COMPLETED' ? order.updatedAt : undefined, createdAt: order?.createdAt ?? new Date().toISOString() }); },
    },
    admin: {
      async getDashboard(): Promise<DashboardStats> { const state = load(); return wait({ totalOrders: state.orders.length, pendingOrders: state.orders.filter((item) => item.status === 'PENDING_PAYMENT').length, todayRevenue: { amount: state.orders.reduce((sum, item) => sum + item.totalAmount.amount, 0), currency: 'TRY' }, weekRevenue: TRY, monthRevenue: TRY, lowStockAlerts: state.products.filter((item) => item.stockQuantity < 5).map((item) => ({ productId: item.id, productName: item.name, quantity: item.stockQuantity })) }); },
      async searchUsers(query = {}) { let items = load().users; if (query.keyword) { const keyword = query.keyword.toLocaleLowerCase('tr-TR'); items = items.filter((item) => `${item.firstName} ${item.lastName} ${item.email} ${item.phone}`.toLocaleLowerCase('tr-TR').includes(keyword)); } if (query.role) items = items.filter((item) => item.role === query.role); if (query.enabled !== undefined) items = items.filter((item) => item.enabled === query.enabled); return wait(page(items, query.page, query.size)); },
      async getUser(id) { const user = load().users.find((item) => item.id === id); if (!user) throw new Error('Kullanıcı bulunamadı.'); return wait(user); },
      async searchProducts(query = {}) { let items = load().products; if (query.keyword) items = items.filter((item) => item.name.toLocaleLowerCase('tr-TR').includes(query.keyword!.toLocaleLowerCase('tr-TR'))); if (query.categoryId) items = items.filter((item) => item.categoryId === query.categoryId); return wait(page(items, query.page, query.size)); },
      async getProduct(id) { return services.catalog.getProduct(id); },
      async createProduct(input) { const state = load(); const product = productFromInput(input); state.products.push(product); save(state); return wait(product); },
      async updateProduct(id, input) { const state = load(); const product = state.products.find((item) => item.id === id)!; Object.assign(product, input, { category: input.categoryId }); save(state); return wait(product); },
      async deleteProduct(id) { const state = load(); state.products = state.products.filter((item) => item.id !== id); save(state); await wait(undefined); },
      async updateStock(id, quantity, status) { const state = load(); const product = state.products.find((item) => item.id === id)!; product.stockQuantity = quantity; product.stockStatus = status as Product['stockStatus']; save(state); return wait(product); },
      async uploadProductImage(id, file, altText) { const state = load(); const product = state.products.find((item) => item.id === id)!; product.images.push({ id: crypto.randomUUID(), url: URL.createObjectURL(file), altText: altText ?? product.name, displayOrder: product.images.length, isPrimary: !product.images.length }); save(state); return wait(product); },
      async deleteProductImage(id, imageId) { const state = load(); const product = state.products.find((item) => item.id === id)!; product.images = product.images.filter((item) => item.id !== imageId); save(state); await wait(undefined); },
      async setPrimaryImage(id, imageId) { const state = load(); const product = state.products.find((item) => item.id === id)!; product.images.forEach((item) => { item.isPrimary = item.id === imageId; }); product.imageUrl = product.images.find((item) => item.isPrimary)?.url ?? product.imageUrl; save(state); return wait(product); },
      async reorderImages(id, imageIds) { const state = load(); const product = state.products.find((item) => item.id === id)!; product.images.sort((a, b) => imageIds.indexOf(a.id) - imageIds.indexOf(b.id)).forEach((item, index) => { item.displayOrder = index; }); save(state); return wait(product); },
      getCategories: async () => wait(load().categories),
      async getCategory(id) { return wait(load().categories.find((item) => item.id === id)); },
      async createCategory(input) { const state = load(); const item = { id: crypto.randomUUID(), slug: input.name.toLocaleLowerCase('tr-TR').replaceAll(' ', '-'), label: input.name, active: true, displayOrder: input.displayOrder ?? 0, ...input }; state.categories.push(item); save(state); return wait(item); },
      async updateCategory(id, input) { const state = load(); const item = state.categories.find((entry) => entry.id === id)!; Object.assign(item, input, { label: input.name }); save(state); return wait(item); },
      async deleteCategory(id) { const state = load(); state.categories = state.categories.filter((item) => item.id !== id); save(state); await wait(undefined); },
      async searchOrders(query = {}) { let items = load().orders; if (query.keyword) items = items.filter((item) => item.orderNumber.includes(query.keyword!)); if (query.status) items = items.filter((item) => item.status === query.status); return wait(page(items, query.page, query.size)); },
      async getOrder(id) { const order = load().orders.find((item) => item.id === id); if (!order) throw new Error('Sipariş bulunamadı.'); return wait(order); },
      async updateOrderStatus(id, status, note) { const state = load(); const order = state.orders.find((item) => item.id === id)!; order.statusHistory.push({ fromStatus: order.status, toStatus: status, changedAt: new Date().toISOString(), note }); order.status = status; save(state); return wait(order); },
      async setCargo(id, cargoCompany, trackingLink) { const state = load(); const order = state.orders.find((item) => item.id === id)!; order.cargoCompany = cargoCompany; order.cargoTrackingLink = trackingLink; save(state); return wait(order); },
      async searchCoupons(query = {}) { let items = load().coupons; if (query.keyword) items = items.filter((item) => item.code.includes(query.keyword!.toUpperCase())); return wait(page(items, query.page, query.size)); },
      async createCoupon(input) { const state = load(); const coupon: Coupon = { id: crypto.randomUUID(), active: true, currentUsageCount: 0, ...input }; state.coupons.push(coupon); save(state); return wait(coupon); },
      async updateCoupon(id, input) { const state = load(); const coupon = state.coupons.find((item) => item.id === id)!; Object.assign(coupon, input); save(state); return wait(coupon); },
      async deactivateCoupon(id) { const state = load(); const coupon = state.coupons.find((item) => item.id === id); if (coupon) coupon.active = false; save(state); await wait(undefined); },
      getCouponAssignments: async () => wait([]), assignCoupon: async () => wait(undefined), revokeCoupon: async () => wait(undefined),
    },
  };
  return services;
}

function createOrder(cart: Cart, address: Address, userId?: string, input?: { couponCode?: string; giftWrapping?: boolean; giftNote?: string; notes?: string }): Order {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), orderNumber: `MRN-${Date.now().toString().slice(-8)}`, userId, items: cart.items.map((item) => ({ productId: item.product.id, productName: item.product.name, unitPrice: { amount: item.product.price, currency: item.product.currency }, quantity: item.quantity, subtotal: { amount: item.product.price * item.quantity, currency: item.product.currency } })), status: 'PENDING_PAYMENT', shippingAddress: address, billingAddress: address, subtotal: cart.totalAmount, discountAmount: TRY, shippingCost: TRY, totalAmount: cart.totalAmount, couponCode: input?.couponCode, paymentStatus: 'PENDING', giftWrapping: input?.giftWrapping ?? false, giftNote: input?.giftNote, notes: input?.notes, statusHistory: [{ toStatus: 'PENDING_PAYMENT', changedAt: now }], createdAt: now, updatedAt: now };
}

function productFromInput(input: { name: string; description?: string; sku: string; price: number; discountPercentage?: number; categoryId: string; active?: boolean; featured?: boolean }): Product {
  const id = crypto.randomUUID(); const slug = input.name.toLocaleLowerCase('tr-TR').replaceAll(' ', '-');
  return { id, slug, name: input.name, description: input.description ?? '', sku: input.sku, category: input.categoryId, categoryId: input.categoryId, price: input.price, currency: 'TRY', imageUrl: '/images/gorsel_2.png', images: [], featured: input.featured ?? false, active: input.active ?? true, stockStatus: 'OUT_OF_STOCK', stockQuantity: 0 };
}
