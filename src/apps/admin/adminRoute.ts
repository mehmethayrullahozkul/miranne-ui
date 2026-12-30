import { useSyncExternalStore } from 'react';
import { hasUnsavedChanges, leaveWithConfirmation } from './unsavedChanges';

export const ADMIN_SECTIONS = [
  { id: 'dashboard', label: 'Genel bakış' },
  { id: 'orders', label: 'Siparişler' },
  { id: 'products', label: 'Ürünler' },
  { id: 'reviews', label: 'Yorumlar' },
  { id: 'categories', label: 'Kategoriler' },
  { id: 'sizes', label: 'Ölçüler' },
  { id: 'home', label: 'Ana sayfa' },
  { id: 'coupons', label: 'Kuponlar' },
  { id: 'shipping', label: 'Kargo' },
  { id: 'store', label: 'Mağaza bilgileri' },
  { id: 'texts', label: 'Yasal metinler' },
  { id: 'users', label: 'Müşteriler' },
  { id: 'audit', label: 'Denetim kayıtları' },
] as const;

export type AdminSection = (typeof ADMIN_SECTIONS)[number]['id'];
export interface AdminRoute { section: AdminSection; id?: string; params: URLSearchParams }

/** Listeden kayda girip geri dönünce süzgeç ve sayfa korunsun diye her listenin son adresi tutulur. */
const lastList = new Map<AdminSection, string>();

/** `#/admin/orders/123?durum=APPROVED` */
function parse(hash: string): AdminRoute {
  const [path, query] = hash.replace(/^#\/admin\/?/, '').split('?');
  const [sectionId, id] = path.split('/');
  const section = ADMIN_SECTIONS.find((item) => item.id === sectionId)?.id ?? 'dashboard';
  if (!id) lastList.set(section, hash);
  return { section, id: id ? decodeURIComponent(id) : undefined, params: new URLSearchParams(query) };
}

export function adminHref(section: AdminSection, id?: string, params?: Record<string, string>): string {
  const query = params ? `?${new URLSearchParams(params).toString()}` : '';
  return `#/admin/${section}${id ? `/${encodeURIComponent(id)}` : ''}${query}`;
}

export const listHref = (section: AdminSection): string => lastList.get(section) || adminHref(section);
/** Kayıttan ya da silmeden sonra sayfa açar; kaydedilmemiş değişiklik sorulmaz. */
export function openAdmin(href: string): void {
  if (href === window.location.hash) return;
  leaving = true;
  window.location.hash = href;
}

/** Süzgeci adreste tutar; boş değer adresten çıkar. Süzgeç değişince ilk sayfaya dönülür. */
export function updateParams(route: AdminRoute, changes: Record<string, string>): void {
  const params = new URLSearchParams(route.params);
  if (!('sayfa' in changes)) params.delete('sayfa');
  Object.entries(changes).forEach(([key, value]) => { if (value) params.set(key, value); else params.delete(key); });
  window.location.replace(adminHref(route.section, undefined, Object.fromEntries(params)));
}

/** Ekrandaki sayfanın adresi. */
let shownHash = window.location.hash;
let leaving = false;

function subscribe(onChange: () => void): () => void {
  const showCurrent = () => { leaving = false; shownHash = window.location.hash; onChange(); };
  const onHashChange = () => {
    if (leaving || !hasUnsavedChanges()) { showCurrent(); return; }
    // Bağlantı ve geri düğmesi adresi çoktan değiştirdi: sorulana kadar formun adresine dönülür.
    const target = window.location.hash;
    window.history.pushState(null, '', shownHash);
    leaveWithConfirmation(() => openAdmin(target));
  };
  shownHash = window.location.hash;
  window.addEventListener('hashchange', onHashChange);
  return () => window.removeEventListener('hashchange', onHashChange);
}

export function useAdminRoute(): AdminRoute {
  return parse(useSyncExternalStore(subscribe, () => shownHash));
}

/** Adresteki sayfa 1'den, API'deki 0'dan başlar. */
export const pageOf = (route: AdminRoute): number => Math.max(0, Number(route.params.get('sayfa') ?? 1) - 1 || 0);
