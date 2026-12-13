import { createContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LEGAL_PREFIX, PRODUCT_DETAIL_PREFIX, ROUTES } from '../constants/app';
import { content, createMenuItems } from '../content/storefrontContent';
import type { AppBootstrap, CartItem, Product, ProductCategory, RegisterPayload, User } from '../models';
import type { MiranneServices } from '../services/contracts';
import { ApiError } from '../services/httpClient';
import { useRuntime } from './RuntimeContext';

const GUEST_CART_KEY = 'miranne.guest-cart';

interface AppContextValue {
  data: AppBootstrap | null; loading: boolean; error: string | null; route: string; drawerOpen: boolean;
  selectedCategory: ProductCategory; cartItems: CartItem[]; cartCount: number; cartTotal: number; user: User | null;
  navigate: (route: string) => void;
  /** Adresi sayfa değiştirmeden ve yukarı kaydırmadan günceller (filtre, arama). */
  replaceRoute: (route: string) => void;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => Promise<void>; updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  retryBootstrap: () => Promise<void>; loginUser: (returnTo?: string) => Promise<void>; completeLogin: () => Promise<string>;
  registerUser: (payload: RegisterPayload) => Promise<void>; requestReset: (email: string) => Promise<void>;
  submitReset: (password: string, token: string) => Promise<void>;
  updateProfile: (payload: Pick<User, 'firstName' | 'lastName' | 'phone'>) => Promise<void>; logout: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);
function getRouteFromHash(): string { return window.location.hash.replace(/^#/, '') || ROUTES.HOME; }
const scroller = () => document.querySelector('.app-scroll');
const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
function readGuestCartRows(): Array<{ productId: string; quantity: number }> {
  try {
    const rows = JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]') as Array<{ productId: string; quantity: number }>;
    return rows.filter((row) => UUID_PATTERN.test(row.productId));
  } catch { return []; }
}
/** Artık satışta olmayan ürünler sepete alınmaz. */
async function loadGuestCart(catalog: MiranneServices['catalog']): Promise<CartItem[]> {
  const rows = readGuestCartRows();
  const products = await catalog.getProductsByIds(rows.map((row) => row.productId));
  return rows.flatMap((row) => { const product = products.find((item) => item.id === row.productId); return product ? [{ product, quantity: row.quantity }] : []; });
}
function writeGuestCart(items: CartItem[]) { localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items.map((item) => ({ productId: item.product.id, quantity: item.quantity })))); }

export function AppProvider({ children }: { children: ReactNode }) {
  const { services, environment } = useRuntime();
  const [data, setData] = useState<AppBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState(getRouteFromHash);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const retryBootstrap = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const categories = await services.catalog.getCategories();
      const allCategories = [{ id: 'all', label: 'Tüm ürünler', slug: 'all', active: true, displayOrder: 0, featured: false }, ...categories.filter((item) => !item.parentId)];
      setData({ categories: allCategories, subcategories: categories.filter((item) => item.parentId), menuItems: createMenuItems(allCategories), content: { ...content, brandName: environment.config.brandName } });
      if (services.auth.isAuthenticated()) {
        try {
          const profile = await services.auth.getProfile(); setUser(profile);
          const serverCart = await services.cart.get(); setCartItems(serverCart.items);
        } catch (caught) {
          if (!(caught instanceof ApiError) || caught.status !== 401) throw caught;
          setUser(null); setCartItems(await loadGuestCart(services.catalog));
        }
      } else setCartItems(await loadGuestCart(services.catalog));
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Uygulama yüklenemedi.'); }
    finally { setLoading(false); }
  }, [environment.config.brandName, services]);

  useEffect(() => { void retryBootstrap(); }, [retryBootstrap]);
  // Her adresin kaydırma konumu saklanır; tarayıcının geri/ileri düğmesiyle dönünce aynı yerden devam edilir.
  const currentRoute = useRef(route);
  const scrollPositions = useRef(new Map<string, number>());
  const restoreTo = useRef<number | null>(null);
  const leaveFor = useCallback((nextRoute: string) => {
    scrollPositions.current.set(currentRoute.current, scroller()?.scrollTop ?? 0);
    currentRoute.current = nextRoute;
    setRoute(nextRoute);
  }, []);
  useEffect(() => {
    const handler = () => {
      const nextRoute = getRouteFromHash();
      if (nextRoute === currentRoute.current) return;
      leaveFor(nextRoute);
      restoreTo.current = scrollPositions.current.get(nextRoute) ?? 0;
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, [leaveFor]);
  useLayoutEffect(() => {
    if (restoreTo.current === null) return;
    scroller()?.scrollTo({ top: restoreTo.current });
    restoreTo.current = null;
  }, [route]);
  // Ürün listesinde kategori yalnızca adresten okunur; adreste yoksa tüm ürünler gösterilir.
  const [routePath, routeQuery] = route.split('?');
  const selectedCategory: ProductCategory = (routePath === ROUTES.PRODUCTS && new URLSearchParams(routeQuery ?? '').get('category')) || 'all';
  const navigate = useCallback((nextRoute: string) => {
    setDrawerOpen(false);
    leaveFor(nextRoute);
    window.location.hash = nextRoute;
    window.requestAnimationFrame(() => { const anchor = nextRoute.split('#')[1]; if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }); else scroller()?.scrollTo({ top: 0 }); });
  }, [leaveFor]);
  const replaceRoute = useCallback((nextRoute: string) => {
    window.history.replaceState(window.history.state, '', `#${nextRoute}`);
    currentRoute.current = nextRoute;
    setRoute(nextRoute);
  }, []);

  const addToCart = useCallback(async (product: Product, quantity = 1) => {
    if (user) { const cart = await services.cart.add(product.id, quantity); setCartItems(cart.items); return; }
    setCartItems((current) => { const existing = current.find((item) => item.product.id === product.id); const next = existing ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item) : [...current, { product, quantity }]; writeGuestCart(next); return next; });
  }, [services.cart, user]);
  const updateCartQuantity = useCallback(async (productId: string, quantity: number) => {
    if (user) { const cart = quantity <= 0 ? await services.cart.remove(productId) : await services.cart.update(productId, quantity); setCartItems(cart.items); return; }
    setCartItems((current) => { const next = quantity <= 0 ? current.filter((item) => item.product.id !== productId) : current.map((item) => item.product.id === productId ? { ...item, quantity } : item); writeGuestCart(next); return next; });
  }, [services.cart, user]);
  const clearCart = useCallback(async () => {
    if (user) await services.cart.clear(); else localStorage.removeItem(GUEST_CART_KEY);
    setCartItems([]);
  }, [services.cart, user]);
  const loginUser = useCallback(async (returnTo?: string) => {
    const destination = returnTo ?? route;
    await services.auth.beginLogin(destination);
  }, [route, services.auth]);
  const completeLogin = useCallback(async () => {
    const profile = await services.auth.completeLoginCallback(); setUser(profile);
    const guest = await loadGuestCart(services.catalog);
    for (const item of guest) await services.cart.add(item.product.id, item.quantity);
    localStorage.removeItem(GUEST_CART_KEY);
    const cart = await services.cart.get(); setCartItems(cart.items);
    return sessionStorage.getItem('miranne.auth.returnTo') ?? (profile.role === 'ADMIN' ? '/admin' : ROUTES.PROFILE);
  }, [services]);
  const registerUser = useCallback(async (payload: RegisterPayload) => { await services.auth.register(payload); navigate(ROUTES.LOGIN); }, [navigate, services.auth]);
  const requestReset = useCallback(async (email: string) => { await services.auth.forgotPassword(email); navigate(ROUTES.RESET_PASSWORD); }, [navigate, services.auth]);
  const submitReset = useCallback(async (password: string, token: string) => { await services.auth.resetPassword(token, password); navigate(ROUTES.RESET_SUCCESS); }, [navigate, services.auth]);
  const updateProfile = useCallback(async (payload: Pick<User, 'firstName' | 'lastName' | 'phone'>) => { setUser(await services.auth.updateProfile(payload)); }, [services.auth]);
  const logout = useCallback(async () => { await services.auth.logout(); setUser(null); setCartItems([]); navigate(ROUTES.LOGIN); }, [navigate, services.auth]);

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  const cartTotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [cartItems]);
  const value = useMemo<AppContextValue>(() => ({ data, loading, error, route, drawerOpen, selectedCategory, cartItems, cartCount, cartTotal, user, navigate, replaceRoute, setDrawerOpen, addToCart, updateCartQuantity, clearCart, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, updateProfile, logout }), [data, loading, error, route, drawerOpen, selectedCategory, cartItems, cartCount, cartTotal, user, navigate, replaceRoute, addToCart, updateCartQuantity, clearCart, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, updateProfile, logout]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function getLegalSlugFromRoute(route: string): string | null { return route.startsWith(LEGAL_PREFIX) ? route.slice(LEGAL_PREFIX.length).split('?')[0] : null; }
export function getProductIdFromRoute(route: string): string | null { return route.startsWith(PRODUCT_DETAIL_PREFIX) ? route.slice(PRODUCT_DETAIL_PREFIX.length).split('?')[0] : null; }
