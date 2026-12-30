import { CATEGORY_PREFIX, PRODUCT_DETAIL_PREFIX, ROUTES } from '../constants/app';
import { pathOf } from './routes';

/** layout.css içindeki geçiş kurallarıyla aynı addır. */
const PHOTO_NAME = 'product-photo';
const GALLERY_PHOTO = '.gallery-strip, .gallery > .detail-image';

/** Bütün ürünler ve kategoriler aynı liste sayfasıdır; aralarında geçiş animasyonu oynatılmaz. */
const pageOf = (path: string): string => (path.startsWith(CATEGORY_PREFIX) ? ROUTES.PRODUCTS : path);
const cardPhoto = (path: string): string => `.product-card-link[href="${CSS.escape(path)}"] .product-image-wrap`;

function findOnScreen(selector: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(selector)].find((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
}

interface PhotoPlace { x: number; y: number; width: number; height: number; photoWidth: number; radius: string }

/** Fotoğraf çerçevesinin yeri ve içindeki resmin kırpılmamış genişliği; `object-fit: cover` ve üzerine gelince büyüme hesaba katılır. */
function measurePhoto(photo: HTMLElement): PhotoPlace | undefined {
  const image = photo.querySelector('img');
  // Yeni sayfanın istediği boy henüz inmediyse oran, etikette yazan ölçülerden alınır.
  const ratio = image?.naturalWidth ? image.naturalWidth / image.naturalHeight : Number(image?.getAttribute('width')) / Number(image?.getAttribute('height'));
  if (!image || !(ratio > 0)) return undefined;
  const { left, top, width, height } = photo.getBoundingClientRect();
  const shown = image.getBoundingClientRect();
  return {
    x: left + width / 2,
    y: top + height / 2,
    width,
    height,
    photoWidth: Math.max(shown.width, shown.height * ratio),
    radius: getComputedStyle(photo).borderRadius,
  };
}

/**
 * Fotoğrafı eski yerinden yenisine taşır. Eski ve yeni görüntüdeki takı hep aynı boyda ve üst üste durur, çift görünmez;
 * çerçeve de eski kadrajdan yenisine geçer. Yalnızca konum ve ölçek değişir; bunu ekran kartı oynattığı için işlemci
 * meşgulken de takılmaz.
 */
function movePhoto(from: PhotoPlace, to: PhotoPlace): void {
  const growth = to.photoWidth / from.photoWidth;
  const frameWidth = (from.width * growth) / to.width;
  const frameHeight = (from.height * growth) / to.height;
  const play = (layer: string, keyframes: PropertyIndexedKeyframes) => document.documentElement.animate(
    keyframes,
    { duration: 400, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: `::view-transition-${layer}(${PHOTO_NAME})` },
  );
  play('image-pair', {
    translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0px 0px'],
    scale: [`${1 / growth}`, '1'],
    transform: [`scale(${frameWidth}, ${frameHeight})`, 'scale(1, 1)'],
  });
  // Ayrı durur: köşe yuvarlaklığı aynı animasyonda olursa hareket işlemciye kalır.
  play('image-pair', { borderRadius: [to.radius, to.radius] });
  // Çerçevenin en-boy değişimi resmi ezmesin diye içerik ters yönde ölçeklenir.
  const transform = [`scale(${1 / frameWidth}, ${1 / frameHeight})`, 'scale(1, 1)'];
  play('old', { transform, scale: [`${growth}`, `${growth}`], opacity: [1, 1] });
  play('new', { transform });
}

/**
 * Sayfayı yumuşak geçişle değiştirir; ürün kartı ile ürün sayfası arasında fotoğraf yerinden büyür veya küçülür.
 * Aynı sayfada kalınıyorsa, tarayıcı desteklemiyorsa veya hareket azaltılmışsa değişiklik anında yapılır.
 * `update` ekranı eşzamanlı güncellemelidir.
 */
export function changePage(from: string, to: string, update: () => void, animate = true): void {
  const [fromPath, toPath] = [pathOf(from), pathOf(to)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate || pageOf(fromPath) === pageOf(toPath) || reducedMotion || !document.startViewTransition) { update(); return; }

  const named: HTMLElement[] = [];
  const namePhoto = (photo?: HTMLElement) => {
    if (!photo) return undefined;
    photo.style.viewTransitionName = PHOTO_NAME;
    named.push(photo);
    return measurePhoto(photo);
  };
  const clearNames = () => named.splice(0).forEach((photo) => { photo.style.viewTransitionName = ''; });

  const openedCard = toPath.startsWith(PRODUCT_DETAIL_PREFIX) ? findOnScreen(cardPhoto(toPath)) : undefined;
  const oldPlace = namePhoto(openedCard ?? findOnScreen(GALLERY_PHOTO));
  let newPlace: PhotoPlace | undefined;
  const transition = document.startViewTransition(() => {
    clearNames();
    update();
    newPlace = namePhoto(findOnScreen(openedCard ? GALLERY_PHOTO : cardPhoto(fromPath)));
  });
  // Geçiş bitmeden yeni sayfa açılırsa tarayıcı öncekini atlar; bu bir hata değildir.
  transition.ready.then(() => { if (oldPlace && newPlace) movePhoto(oldPlace, newPlace); }, () => undefined);
  void transition.finished.finally(clearNames);
}
