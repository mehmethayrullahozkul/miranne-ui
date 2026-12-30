import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { AUTH_ROUTES, CATEGORY_PREFIX, PASSWORD_CHANGED, ROUTES } from '../constants/app';
import { content, createMenuItems } from '../content/storefrontContent';
import type { AppBootstrap, CartItem, Category, Product, ProductSize, RegisterPayload, User } from '../models';
import type { MiranneServices } from '../services/contracts';
import { ApiError } from '../services/httpClient';
import { cartItemKey } from '../utils/cart';
import { ALL_PRODUCTS_ID } from '../utils/categories';
import { clearCheckoutDraft } from '../utils/checkoutDraft';
import { isUuid, legacyRouteOf, resolveLegacyIds } from '../utils/legacyRoutes';
import { focusPage, scrollMotion } from '../utils/pageFocus';
import { changePage } from '../utils/pageTransition';
import { pathOf, slugOf } from '../utils/routes';
import { removeServerTags } from '../utils/serverTags';
import { isSellable } from '../utils/stock';
import { useRuntime } from './RuntimeContext';

const GUEST_CART_KEY = 'miranne.guest-cart';

interface AppContextValue {
  data: AppBootstrap | null; loading: boolean; error: string | null; route: string; drawerOpen: boolean;
  /** Adresi açık olan ana ya da alt kategori. */
  openCategory?: Category;
  /** Menülerde seçili görünen ana kategorinin ID'si; ürün listesi dışında boştur. */
  selectedCategory?: string; cartItems: CartItem[]; cartCount: number; cartTotal: number; user: User | null;
  /** Açık sayfada oturum sona erdi; giriş yapılana ya da uyarı kapatılana kadar doğrudur. */
  sessionExpired: boolean; dismissSessionExpired: () => void;
  navigate: (route: string) => void;
  /** Adresi sayfa değiştirmeden ve yukarı kaydırmadan günceller (filtre, arama). */
  replaceRoute: (route: string) => void;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, size: ProductSize, quantity?: number) => Promise<void>; updateCartQuantity: (item: CartItem, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  /** Sayfa açıkken değişmiş olabilecek kargo ücretini ve sepetteki ürün fiyatlarını yeniden yükler. */
  refreshPrices: () => Promise<void>;
  retryBootstrap: () => Promise<void>;
  /** Giriş formunu açar. `returnTo` verilmezse girişten sonra açık sayfaya dönülür. */
  loginUser: (returnTo?: string) => Promise<void>; completeLogin: () => Promise<string>;
  registerUser: (payload: RegisterPayload) => Promise<void>; requestReset: (email: string) => Promise<void>;
  submitReset: (password: string, token: string) => Promise<void>;
  updateProfile: (payload: Pick<User, 'firstName' | 'lastName' | 'phone'>) => Promise<void>; logout: () => Promise<void>;
  /** Şifreyi değiştirir, oturumu kapatır ve yeniden giriş isteyen sayfayı açar. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);
/** Tarayıcıdaki adres. Eski `#` adresi ve sondaki fazla `/`, geçmişe yeni kayıt eklemeden bugünkü adresle değiştirilir. */
export function readRoute(): string {
  const { pathname, search, hash } = window.location;
  const shown = `${pathname}${search}${hash}`;
  const path = pathname.replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1');
  const route = legacyRouteOf(window.location) ?? `${path}${search}${hash}`;
  if (route !== shown) window.history.replaceState(window.history.state, '', route);
  return route;
}
const scroller = () => document.querySelector('.app-scroll');
/** Adreste `#about` gibi bir bölüm varsa oraya kaydırır. */
function scrollToAnchor(route: string, behavior: ScrollBehavior): boolean {
  const anchor = route.split('#')[1];
  if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior });
  return Boolean(anchor);
}
interface GuestCartRow { productId: string; sizeOptionId: string; quantity: number }
function readGuestCartRows(): GuestCartRow[] {
  try {
    const rows = JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]') as GuestCartRow[];
    return rows.filter((row) => isUuid(row.productId) && isUuid(row.sizeOptionId));
  } catch { return []; }
}
/** Artık satışta olmayan ürünler ve ölçüler sepete alınmaz. */
async function loadGuestCart(catalog: MiranneServices['catalog']): Promise<CartItem[]> {
  const rows = readGuestCartRows();
  const products = await catalog.getProductsByIds([...new Set(rows.map((row) => row.productId))]);
  return rows.flatMap(({ productId, sizeOptionId, quantity }) => {
    const product = products.find((item) => item.id === productId);
    const size = product?.sizes.find((item) => item.sizeOptionId === sizeOptionId);
    return product && size ? [{ product, size, quantity }] : [];
  });
}
function writeGuestCart(items: CartItem[]) { localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items.map(({ product, size, quantity }) => ({ productId: product.id, sizeOptionId: size.sizeOptionId, quantity })))); }

const ADMIN_IN_STORE = 'Yönetici hesabıyla mağazada alışveriş yapılamaz. Yönetim panelini kullanın.';

export function AppProvider({ children }: { children: ReactNode }) {
  const { services, environment } = useRuntime();
  const [data, setData] = useState<AppBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState(readRoute);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const firstRoute = useRef(route);
  useEffect(() => { if (route !== firstRoute.current) removeServerTags(); }, [route]);
  const currentRoute = useRef(route);
  const replaceRoute = useCallback((nextRoute: string) => {
    window.history.replaceState(window.history.state, '', nextRoute);
    currentRoute.current = nextRoute;
    setRoute(nextRoute);
  }, []);

  const retryBootstrap = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [categories, shipping] = await Promise.all([services.catalog.getCategories(), services.orders.getShippingSettings()]);
      const allCategories = [{ id: ALL_PRODUCTS_ID, label: 'Tüm ürünler', slug: '', description: '', active: true, displayOrder: 0, featured: false }, ...categories.filter((item) => !item.parentId)];
      const resolvedRoute = await resolveLegacyIds(currentRoute.current, categories, services.catalog.getProductsByIds);
      if (resolvedRoute !== currentRoute.current) replaceRoute(resolvedRoute);
      setData({ categories: allCategories, subcategories: categories.filter((item) => item.parentId), menuItems: createMenuItems(allCategories), content: { ...content, brandName: environment.config.brandName }, shipping });
      if (services.auth.isAuthenticated()) {
        try {
          const profile = await services.auth.getProfile();
          // Backend müşteri işlemlerini yöneticiye kapatır; eski bir yönetici oturumu mağazada misafir gibi devam eder.
          if (profile.role === 'ADMIN') { await services.auth.logout(); setCartItems(await loadGuestCart(services.catalog)); return; }
          setUser(profile);
          const serverCart = await services.cart.get(); setCartItems(serverCart.items);
        } catch (caught) {
          if (!(caught instanceof ApiError) || caught.status !== 401) throw caught;
          setUser(null); setCartItems(await loadGuestCart(services.catalog));
        }
      } else setCartItems(await loadGuestCart(services.catalog));
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Uygulama yüklenemedi.'); }
    finally { setLoading(false); }
  }, [environment.config.brandName, replaceRoute, services]);

  useEffect(() => { void retryBootstrap(); }, [retryBootstrap]);
  // Sepet hesapta durur; giriş yapılana kadar misafir sepeti gösterilir.
  useEffect(() => {
    if (!user) return;
    return services.auth.onSessionExpired(() => {
      setUser(null); setSessionExpired(true); setCartItems([]);
      void loadGuestCart(services.catalog).then(setCartItems, () => undefined);
    });
  }, [services, user]);
  const dismissSessionExpired = useCallback(() => setSessionExpired(false), []);
  // Her adresin kaydırma konumu saklanır; tarayıcının geri/ileri düğmesiyle dönünce aynı yerden devam edilir.
  const scrollPositions = useRef(new Map<string, number>());
  const openRoute = useCallback((nextRoute: string, scroll: () => void, animate?: boolean) => {
    const previousRoute = currentRoute.current;
    scrollPositions.current.set(previousRoute, scroller()?.scrollTop ?? 0);
    currentRoute.current = nextRoute;
    // Kaydırma da geçişin içinde yapılır; yeni sayfa doğru konumda belirir.
    changePage(previousRoute, nextRoute, () => { flushSync(() => { setDrawerOpen(false); setRoute(currentRoute.current); }); scroll(); focusPage(); }, animate);
  }, []);
  useEffect(() => {
    const handler = (event: PopStateEvent) => {
      // Açık sekmede adres çubuğuna yazılan eski adres, yeni açılmış gibi çözülür.
      if (legacyRouteOf(window.location)) { window.location.reload(); return; }
      const nextRoute = readRoute();
      if (nextRoute === currentRoute.current) return;
      const top = scrollPositions.current.get(nextRoute) ?? 0;
      // Kaydırarak geri dönmede geçişi tarayıcı kendisi çizer; ikinci kez oynatılmaz.
      openRoute(nextRoute, () => scroller()?.scrollTo({ top }), !event.hasUAVisualTransition);
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, [openRoute]);
  // `/#about` yeni sekmede açıldıysa bölüm, sayfa çizildikten sonra bulunur.
  useEffect(() => { if (!loading) scrollToAnchor(currentRoute.current, 'auto'); }, [loading]);
  const categorySlug = slugOf(route, CATEGORY_PREFIX);
  const openCategory = categorySlug ? [...data?.categories ?? [], ...data?.subcategories ?? []].find(({ slug }) => slug === categorySlug) : undefined;
  const selectedCategory = pathOf(route) === ROUTES.PRODUCTS ? ALL_PRODUCTS_ID : openCategory?.parentId ?? openCategory?.id;
  const navigate = useCallback((nextRoute: string) => {
    // Açık sayfanın bağlantısı geçmişe ikinci kez eklenmez.
    const opened = nextRoute === currentRoute.current;
    openRoute(nextRoute, () => { if (!scrollToAnchor(nextRoute, scrollMotion())) scroller()?.scrollTo({ top: 0 }); });
    if (!opened) window.history.pushState(null, '', nextRoute);
  }, [openRoute]);

  const addToCart = useCallback(async (product: Product, size: ProductSize, quantity = 1) => {
    if (user) { const cart = await services.cart.add(product.id, size.sizeOptionId, quantity); setCartItems(cart.items); return; }
    const key = cartItemKey({ product, size });
    setCartItems((current) => {
      const existing = current.some((item) => cartItemKey(item) === key);
      const next = existing ? current.map((item) => cartItemKey(item) === key ? { ...item, quantity: item.quantity + quantity } : item) : [...current, { product, size, quantity }];
      writeGuestCart(next);
      return next;
    });
  }, [services.cart, user]);
  const updateCartQuantity = useCallback(async (changed: CartItem, quantity: number) => {
    const { product: { id: productId }, size: { sizeOptionId } } = changed;
    if (user) { const cart = quantity <= 0 ? await services.cart.remove(productId, sizeOptionId) : await services.cart.update(productId, sizeOptionId, quantity); setCartItems(cart.items); return; }
    const key = cartItemKey(changed);
    setCartItems((current) => { const next = quantity <= 0 ? current.filter((item) => cartItemKey(item) !== key) : current.map((item) => cartItemKey(item) === key ? { ...item, quantity } : item); writeGuestCart(next); return next; });
  }, [services.cart, user]);
  const clearCart = useCallback(async () => {
    if (user) await services.cart.clear(); else localStorage.removeItem(GUEST_CART_KEY);
    setCartItems([]);
  }, [services.cart, user]);
  const refreshPrices = useCallback(async () => {
    const productIds = [...new Set(cartItems.map((item) => item.product.id))];
    const [shipping, products] = await Promise.all([services.orders.getShippingSettings(), services.catalog.getProductsByIds(productIds)]);
    setData((current) => current && { ...current, shipping });
    setCartItems((current) => current.map((item) => {
      const product = products.find(({ id }) => id === item.product.id) ?? item.product;
      return { ...item, product, size: product.sizes.find(({ sizeOptionId }) => sizeOptionId === item.size.sizeOptionId) ?? item.size };
    }));
  }, [cartItems, services]);
  const loginUser = useCallback(async (returnTo?: string) => {
    const destination = returnTo ?? (AUTH_ROUTES.includes(pathOf(route)) ? ROUTES.PROFILE : route);
    await services.auth.beginLogin(destination);
  }, [route, services.auth]);
  const completeLogin = useCallback(async () => {
    const profile = await services.auth.completeLoginCallback();
    if (profile.role === 'ADMIN') { await services.auth.logout(); throw new Error(ADMIN_IN_STORE); }
    setUser(profile); setSessionExpired(false);
    const guest = await loadGuestCart(services.catalog);
    // Bu arada tükenen ölçüyü backend sepete kabul etmez; giriş bu yüzden yarıda kalmasın.
    const sellable = guest.filter(({ product, size }) => isSellable(product) && size.stockQuantity > 0);
    for (const { product, size, quantity } of sellable) await services.cart.add(product.id, size.sizeOptionId, quantity);
    localStorage.removeItem(GUEST_CART_KEY);
    const cart = await services.cart.get(); setCartItems(cart.items);
    return sessionStorage.getItem('miranne.auth.returnTo') ?? ROUTES.PROFILE;
  }, [services]);
  const registerUser = useCallback(async (payload: RegisterPayload) => { await services.auth.register(payload); }, [services.auth]);
  const requestReset = useCallback(async (email: string) => { await services.auth.forgotPassword(email); navigate(ROUTES.RESET_PASSWORD); }, [navigate, services.auth]);
  const submitReset = useCallback(async (password: string, token: string) => { await services.auth.resetPassword(token, password); navigate(ROUTES.RESET_SUCCESS); }, [navigate, services.auth]);
  const updateProfile = useCallback(async (payload: Pick<User, 'firstName' | 'lastName' | 'phone'>) => { setUser(await services.auth.updateProfile(payload)); }, [services.auth]);
  const endSession = useCallback(async () => { await services.auth.logout(); clearCheckoutDraft(); setUser(null); setCartItems([]); }, [services.auth]);
  const logout = useCallback(async () => { await endSession(); navigate(ROUTES.HOME); }, [endSession, navigate]);
  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    await services.auth.changePassword(currentPassword, newPassword);
    // Backend bu cihazdaki dahil bütün oturumları kapatır.
    await endSession();
    navigate(PASSWORD_CHANGED);
  }, [endSession, navigate, services.auth]);

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  // Kuruşa yuvarlanır: 0.1 + 0.2 gibi toplamların fazla basamaklarını backend kabul etmez.
  const cartTotal = useMemo(() => Math.round(cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100) / 100, [cartItems]);
  const value = useMemo<AppContextValue>(() => ({ data, loading, error, route, drawerOpen, openCategory, selectedCategory, cartItems, cartCount, cartTotal, user, sessionExpired, dismissSessionExpired, navigate, replaceRoute, setDrawerOpen, addToCart, updateCartQuantity, clearCart, refreshPrices, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, updateProfile, logout, changePassword }), [data, loading, error, route, drawerOpen, openCategory, selectedCategory, cartItems, cartCount, cartTotal, user, sessionExpired, dismissSessionExpired, navigate, replaceRoute, addToCart, updateCartQuantity, clearCart, refreshPrices, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, updateProfile, logout, changePassword]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

