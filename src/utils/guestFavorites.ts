import type { Product } from '../models';
import type { MiranneServices } from '../services/contracts';
import { ApiError } from '../services/httpClient';
import { isUuid } from './legacyRoutes';

const GUEST_FAVORITES_KEY = 'miranne.guest-favorites';

/** Giriş yapmamış ziyaretçinin favorileri bu tarayıcıda durur; son eklenen sondadır. */
export function readGuestFavorites(): string[] {
  try { return (JSON.parse(localStorage.getItem(GUEST_FAVORITES_KEY) ?? '[]') as string[]).filter(isUuid); } catch { return []; }
}

export function saveGuestFavorite(productId: string, favorite: boolean): void {
  const others = readGuestFavorites().filter((id) => id !== productId);
  localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(favorite ? [...others, productId] : others));
}

/** Hesaptaki gibi son eklenen önce gelir; artık satışta olmayan ürünler listede görünmez. */
export async function loadGuestFavorites(catalog: MiranneServices['catalog']): Promise<Product[]> {
  const ids = readGuestFavorites().reverse();
  const products = await catalog.getProductsByIds(ids);
  return products.sort((left, right) => ids.indexOf(left.id) - ids.indexOf(right.id));
}

/**
 * Girişten sonra tarayıcıdaki favorileri hesaba ekler ve eklenenleri döner. Tarayıcıdaki liste ancak hepsi eklenince
 * silinir; yarıda kalırsa bir sonraki açılışta kalanlar eklenir.
 */
export async function moveGuestFavorites({ catalog, favorites }: MiranneServices, savedIds: string[]): Promise<string[]> {
  const products = (await loadGuestFavorites(catalog)).filter(({ id }) => !savedIds.includes(id)).reverse();
  for (const { id } of products) {
    await favorites.add(id).catch((caught) => {
      // Başka sekme aynı ürünü eklediyse ya da ürün bu arada silindiyse yapılacak iş kalmamıştır.
      if (!(caught instanceof ApiError) || (caught.status !== 409 && caught.status !== 404)) throw caught;
    });
  }
  localStorage.removeItem(GUEST_FAVORITES_KEY);
  return products.map(({ id }) => id);
}
