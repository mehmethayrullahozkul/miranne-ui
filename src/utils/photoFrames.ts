/** Fotoğraf çerçevesinin ekrandaki yeri. Tarayıcı indireceği dosyayı buna göre seçer; ölçüler CSS'teki yerleşimle aynıdır. */
export interface PhotoFrame {
  /** Genişliğin yüksekliğe oranı. */
  ratio: number;
  /** Genişlikler ve geçerli oldukları ekranlar; ilk uyan kullanılır, sonuncusunun koşulu yoktur. */
  widths: Array<[width: string, media?: string]>;
}

const WIDE = '(min-width: 1304px)';
const TABLET = '(min-width: 768px)';

export const PHOTO_FRAMES = {
  /** styles/catalog.css `.product-grid`: telefonda 2, sonra alana göre 3-5 sütun. */
  card: { ratio: 0.82, widths: [['250px', '(min-width: 1200px)'], ['25vw - 31px', '(min-width: 944px)'], ['33.3vw - 35px', TABLET], ['50vw - 28px']] },
  /** styles/product.css `.product-detail` içindeki sol sütun; telefonda ekranın tamamı. */
  gallery: { ratio: 1, widths: [['646px', WIDE], ['52vw - 35px', TABLET], ['100vw']] },
  galleryThumb: { ratio: 1, widths: [['70px', TABLET], ['54px']] },
  /** styles/home.css `--charm`; 5 piksellik kenarlıkları çıkarılmıştır. */
  categoryCharm: { ratio: 1, widths: [['clamp(96px, 15vw, 190px) - 10px']] },
  cartItem: { ratio: 0.82, widths: [['120px', TABLET], ['92px']] },
  checkoutItem: { ratio: 0.87, widths: [['56px']] },
  adminCell: { ratio: 0.83, widths: [['52px']] },
  adminImage: { ratio: 0.82, widths: [['200px']] },
  adminCategory: { ratio: 1, widths: [['40px']] },
  adminCategoryPreview: { ratio: 1, widths: [['120px']] },
} satisfies Record<string, PhotoFrame>;

/** Fotoğraf çerçeveyi kaplar; çerçeveden enliyse kenarları taşar ve çizilen genişliği çerçeveninkinden büyüktür. */
export function photoSizes({ ratio, widths }: PhotoFrame, photoRatio: number): string {
  const overflow = Math.max(1, photoRatio / ratio).toFixed(2);
  return widths.map(([width, media]) => `${media ? `${media} ` : ''}calc((${width}) * ${overflow})`).join(', ');
}
