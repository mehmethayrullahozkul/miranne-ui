import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PRODUCT_DETAIL_PREFIX, ROUTES } from '../constants/app';
import { appBootstrap } from '../mocks/mockData';
import type { AppBootstrap, CartItem, Product, ProductCategory, RegisterPayload, User } from '../models';
import { useRuntime } from './RuntimeContext';

const GUEST_CART_KEY = 'miranne.guest-cart';

interface AppContextValue {
  data: AppBootstrap | null; loading: boolean; error: string | null; route: string; drawerOpen: boolean;
  selectedCategory: ProductCategory; cartItems: CartItem[]; cartCount: number; cartTotal: number; user: User | null;
  navigate: (route: string) => void; setDrawerOpen: (open: boolean) => void; setSelectedCategory: (category: ProductCategory) => void;
  addToCart: (product: Product) => Promise<void>; updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  retryBootstrap: () => Promise<void>; loginUser: (returnTo?: string) => Promise<void>; completeLogin: () => Promise<string>;
  registerUser: (payload: RegisterPayload) => Promise<void>; requestReset: (email: string) => Promise<void>;
  submitReset: (password: string, token: string) => Promise<void>; logout: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);
function getRouteFromHash(): string { return window.location.hash.replace(/^#/, '') || ROUTES.HOME; }
function readGuestCart(products: Product[]): CartItem[] {
  try {
    const rows = JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]') as Array<{ productId: string; quantity: number }>;
    return rows.flatMap((row) => { const product = products.find((item) => item.id === row.productId); return product ? [{ product, quantity: row.quantity }] : []; });
  } catch { return []; }
}
function writeGuestCart(items: CartItem[]) { localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items.map((item) => ({ productId: item.product.id, quantity: item.quantity })))); }

export function AppProvider({ children }: { children: ReactNode }) {
  const { services, environment } = useRuntime();
  const [data, setData] = useState<AppBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState(getRouteFromHash);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCategory, setSelectedCategoryState] = useState<ProductCategory>('all');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const retryBootstrap = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [productPage, categories] = await Promise.all([services.catalog.getProducts({ size: 100 }), services.catalog.getCategories()]);
      const products = productPage.content;
      setData({ ...appBootstrap, products, categories: [{ id: 'all', label: 'Tüm Ürünler', slug: 'all', active: true, displayOrder: 0 }, ...categories], content: { ...appBootstrap.content, brandName: environment.config.brandName } });
      if (services.auth.isAuthenticated()) {
        const profile = await services.auth.getProfile(); setUser(profile);
        const serverCart = await services.cart.get(); setCartItems(serverCart.items);
      } else setCartItems(readGuestCart(products));
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Uygulama yüklenemedi.'); }
    finally { setLoading(false); }
  }, [environment.config.brandName, services]);

  useEffect(() => { void retryBootstrap(); }, [retryBootstrap]);
  useEffect(() => { const handler = () => setRoute(getRouteFromHash()); window.addEventListener('hashchange', handler); return () => window.removeEventListener('hashchange', handler); }, []);
  useEffect(() => { const category = new URLSearchParams(route.split('?')[1] ?? '').get('category'); if (category) setSelectedCategoryState(category); }, [route]);
  const navigate = useCallback((nextRoute: string) => { setDrawerOpen(false); window.location.hash = nextRoute; setRoute(nextRoute); window.requestAnimationFrame(() => { const anchor = nextRoute.split('#')[1]; if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' }); else document.querySelector('.app-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }); }); }, []);
  const setSelectedCategory = useCallback((category: ProductCategory) => setSelectedCategoryState(category), []);

  const addToCart = useCallback(async (product: Product) => {
    if (user) { const cart = await services.cart.add(product.id, 1); setCartItems(cart.items); return; }
    setCartItems((current) => { const existing = current.find((item) => item.product.id === product.id); const next = existing ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { product, quantity: 1 }]; writeGuestCart(next); return next; });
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
    if (environment.profile === 'mock') {
      const profile = await services.auth.getProfile(); setUser(profile);
      const guest = data ? readGuestCart(data.products) : [];
      for (const item of guest) await services.cart.add(item.product.id, item.quantity);
      localStorage.removeItem(GUEST_CART_KEY);
      const cart = await services.cart.get(); setCartItems(cart.items);
      navigate(destination === ROUTES.LOGIN ? ROUTES.PROFILE : destination);
    }
  }, [data, environment.profile, navigate, route, services]);
  const completeLogin = useCallback(async () => {
    const profile = await services.auth.completeLoginCallback(); setUser(profile);
    const guest = data ? readGuestCart(data.products) : [];
    for (const item of guest) await services.cart.add(item.product.id, item.quantity);
    localStorage.removeItem(GUEST_CART_KEY);
    const cart = await services.cart.get(); setCartItems(cart.items);
    return sessionStorage.getItem('miranne.auth.returnTo') ?? (profile.role === 'ADMIN' ? '/admin' : ROUTES.PROFILE);
  }, [data, services]);
  const registerUser = useCallback(async (payload: RegisterPayload) => { await services.auth.register(payload); navigate(ROUTES.LOGIN); }, [navigate, services.auth]);
  const requestReset = useCallback(async (email: string) => { await services.auth.forgotPassword(email); navigate(ROUTES.RESET_SUCCESS); }, [navigate, services.auth]);
  const submitReset = useCallback(async (password: string, token: string) => { await services.auth.resetPassword(token, password); navigate(ROUTES.RESET_SUCCESS); }, [navigate, services.auth]);
  const logout = useCallback(async () => { await services.auth.logout(); setUser(null); setCartItems(data ? readGuestCart(data.products) : []); navigate(ROUTES.LOGIN); }, [data, navigate, services.auth]);

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  const cartTotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [cartItems]);
  const value = useMemo<AppContextValue>(() => ({ data, loading, error, route, drawerOpen, selectedCategory, cartItems, cartCount, cartTotal, user, navigate, setDrawerOpen, setSelectedCategory, addToCart, updateCartQuantity, clearCart, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, logout }), [data, loading, error, route, drawerOpen, selectedCategory, cartItems, cartCount, cartTotal, user, navigate, setSelectedCategory, addToCart, updateCartQuantity, clearCart, retryBootstrap, loginUser, completeLogin, registerUser, requestReset, submitReset, logout]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function getProductIdFromRoute(route: string): string | null { return route.startsWith(PRODUCT_DETAIL_PREFIX) ? route.slice(PRODUCT_DETAIL_PREFIX.length).split('?')[0] : null; }
