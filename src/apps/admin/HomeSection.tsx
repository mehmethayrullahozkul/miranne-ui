import { useState } from 'react';
import { CheckboxField } from '../../components/FormField';
import { Photo } from '../../components/Photo';
import { FEATURED_LIMIT } from '../../constants/app';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import { useDebounced } from '../../hooks/useDebounced';
import type { Category, Product } from '../../models';
import { isSellable, STOCK_STATUS_LABELS } from '../../utils/stock';
import { PHOTO_FRAMES } from '../../utils/photoFrames';
import { errorText, useLoad } from './adminHooks';
import { adminHref } from './adminRoute';
import { categoryPath } from './adminRules';
import { AdminHeader, Loaded, Panel } from './adminUi';

const MAX_LISTED = 100;
const MAX_CANDIDATES = 8;
const MIN_KEYWORD = 2;

/** Mağaza ana sayfasında öne çıkan kategorilerin ve ürünlerin seçimi. Her değişiklik hemen kaydedilir. */
export function HomeSection() {
  return (
    <>
      <AdminHeader title="Ana sayfa" note="Seçimleriniz mağazada hemen görünür." />
      <div className="admin-stack">
        <Panel title="Öne çıkan kategoriler"><FeaturedCategories /></Panel>
        <Panel title="Öne çıkan parçalar"><FeaturedProducts /></Panel>
      </div>
    </>
  );
}

/** Değişikliği kaydeder ve sonucu bildirir; kayıt bitmeden ikincisini başlatmaz. */
function useSave() {
  const showToast = useToast();
  const [busy, setBusy] = useState(false);
  const save = async (action: () => Promise<void>, done: string) => {
    if (busy) return;
    setBusy(true);
    try { await action(); showToast(done); }
    catch (caught) { showToast(errorText(caught), { tone: 'error' }); }
    finally { setBusy(false); }
  };
  return { busy, save };
}

function FeaturedCategories() {
  const { services: { admin } } = useRuntime();
  const state = useLoad(() => admin.getCategories(), [admin]);
  const { save } = useSave();
  const setFeatured = (category: Category, featured: boolean) => void save(async () => {
    await admin.setCategoryFeatured(category.id, featured);
    state.setData((state.data ?? []).map((item) => (item.id === category.id ? { ...item, featured } : item)));
  }, featured ? 'Kategori öne çıkarıldı' : 'Kategori öne çıkanlardan kaldırıldı');
  const label = (category: Category, categories: Category[]) => `${categoryPath(category, categories)}${category.active ? '' : ' (kapalı)'}`;
  return (
    <Loaded {...state}>
      {(categories) => (
        <>
          <p className="admin-note">Ana sayfada yuvarlak fotoğraflı bağlantılar olarak görünür. Kapalı kategoriler ve satışta ürünü olmayan alt kategoriler gösterilmez. Sırayı ve fotoğrafı <a href={adminHref('categories')}>Kategoriler</a> bölümünden değiştirebilirsiniz.</p>
          <div className="admin-checks">
            {categories.map((category) => (
              <CheckboxField key={category.id} label={label(category, categories)} checked={category.featured} onChange={(featured) => setFeatured(category, featured)} />
            ))}
          </div>
        </>
      )}
    </Loaded>
  );
}

/** Mağazadaki sırayla aynı: önce satın alınabilenler, sonra yeniler. Liste backend'den zaten yeniden eskiye gelir. */
const inShopOrder = (products: Product[]) => [...products].sort((left, right) => Number(isSellable(right)) - Number(isSellable(left)) || Number(right.active) - Number(left.active));

function shopStatus(product: Product, index: number): string {
  if (!product.active) return 'Satışta değil, mağazada görünmez';
  return index < FEATURED_LIMIT ? STOCK_STATUS_LABELS[product.stockStatus] : `İlk ${FEATURED_LIMIT} ürünün dışında, ana sayfada görünmez`;
}

function FeaturedProducts() {
  const { services: { admin } } = useRuntime();
  const [keyword, setKeyword] = useState('');
  const term = useDebounced(keyword.trim());
  const featured = useLoad(async () => inShopOrder((await admin.searchProducts({ featured: true, size: MAX_LISTED })).content), [admin]);
  const candidates = useLoad(async () => (term.length < MIN_KEYWORD ? null : (await admin.searchProducts({ keyword: term, active: true, featured: false, size: MAX_CANDIDATES })).content), [admin, term]);
  const { busy, save } = useSave();
  const setFeatured = (product: Product, value: boolean) => void save(async () => {
    await admin.setProductFeatured(product.id, value);
    await featured.reload();
  }, value ? 'Ürün öne çıkarıldı' : 'Ürün öne çıkanlardan kaldırıldı');
  const cell = (product: Product, detail: string) => (
    <div className="product-cell"><Photo image={product.image} frame={PHOTO_FRAMES.adminCell} alt="" loading="lazy" /><span><a className="row-link" href={adminHref('products', product.id)}>{product.name}</a><small>{detail}</small></span></div>
  );
  return (
    <Loaded {...featured}>
      {(products) => {
        const addable = candidates.data?.filter((product) => !products.some((item) => item.id === product.id));
        return (
          <>
            <p className="admin-note">Ana sayfada ilk {FEATURED_LIMIT} ürün görünür: önce stokta olanlar, sonra en yeni eklenenler.</p>
            {products.length
              ? <ul className="admin-lines">{products.map((product, index) => <li key={product.id}>{cell(product, shopStatus(product, index))}<button type="button" className="text-link danger" aria-label={`${product.name} ürününü öne çıkanlardan çıkar`} disabled={busy} onClick={() => setFeatured(product, false)}>Çıkar</button></li>)}</ul>
              : <p className="admin-note">Henüz öne çıkan ürün seçmediniz.</p>}
            <div className="form-field">
              <label htmlFor="featured-search">Ürün ekle</label>
              <input id="featured-search" type="search" autoComplete="off" maxLength={100} placeholder="Ürün adı veya SKU" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            </div>
            <div aria-live="polite">
              {candidates.error && <p className="page-error">{candidates.error}</p>}
              {addable && (addable.length
                ? <ul className="admin-lines">{addable.map((product) => <li key={product.id}>{cell(product, product.sku)}<button type="button" className="text-link" aria-label={`${product.name} ürününü öne çıkar`} disabled={busy} onClick={() => setFeatured(product, true)}>Ekle</button></li>)}</ul>
                : <p className="admin-note">Eklenecek ürün bulunamadı.</p>)}
            </div>
          </>
        );
      }}
    </Loaded>
  );
}
