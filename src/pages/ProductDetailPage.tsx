import { useEffect, useRef, useState } from 'react';
import { ProductBadges } from '../components/Badge';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { FavoriteButton } from '../components/FavoriteButton';
import { Icon } from '../components/Icon';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProductGallery } from '../components/ProductGallery';
import { ProductGrid } from '../components/ProductGrid';
import { QuantityControl } from '../components/QuantityControl';
import { SizePicker } from '../components/SizePicker';
import { LEGAL_PREFIX, LEGAL_SLUGS, ROUTES } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { filtersRoute } from '../utils/catalog';
import { categoryPathOf } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';
import { shippingText } from '../utils/shipping';
import { isSellable } from '../utils/stock';

/** Geri dönünce öneriler beklemeden çizilir ve kaydırma konumu korunur. */
const loadedSimilar = new Map<string, Product[]>();

export function ProductDetailPage({ productId }: { productId: string }) {
  const { data, navigate } = useApp();
  const { services } = useRuntime();
  // Listeden gelindiyse ürün hemen çizilir; güncel fiyat ve stok gelene kadar sepete eklenemez.
  const [product, setProduct] = useState(() => services.catalog.getLoadedProduct(productId));
  const [upToDate, setUpToDate] = useState(false);
  const [similar, setSimilar] = useState(() => loadedSimilar.get(productId) ?? []);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    services.catalog.getProduct(productId)
      .then((item) => { if (active) { setProduct(item); setUpToDate(true); } })
      .catch((error) => { if (active) setLoadError(error instanceof Error ? error.message : 'Ürün yüklenemedi.'); });
    // Öneriler yüklenemezse bölüm hiç görünmez; ürün sayfası etkilenmez.
    services.catalog.getSimilarProducts(productId).then((items) => { loadedSimilar.set(productId, items); if (active) setSimilar(items); }).catch(() => undefined);
    return () => { active = false; };
  }, [productId, services.catalog]);

  if (!data) return null;
  const copy = data.content.products;
  if (loadError) return <main className="page-with-padding"><EmptyState title={copy.notFound} text={loadError} actionLabel={copy.showAll} onAction={() => navigate(ROUTES.PRODUCTS)} /></main>;
  if (!product) return <main className="product-detail-page" aria-busy="true"><div className="product-detail"><span className="skeleton detail-image" /><div className="detail-copy"><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line short" /></div></div></main>;

  const [category, subcategory] = categoryPathOf(product.categoryId, [...data.categories, ...data.subcategories]);

  return (
    <main className="product-detail-page">
      <nav className="breadcrumb" aria-label={copy.breadcrumb}>
        <button onClick={() => navigate(ROUTES.PRODUCTS)}>{copy.title}</button>
        {category && <><Icon name="chevron" size={14} /><button onClick={() => navigate(filtersRoute({ category: category.id }))}>{category.label}</button></>}
        {subcategory && <><Icon name="chevron" size={14} /><button onClick={() => navigate(filtersRoute({ category: category.id, subcategory: subcategory.id }))}>{subcategory.label}</button></>}
      </nav>
      <div className="product-detail">
        <ProductGallery product={product} />
        <ProductPurchase product={product} upToDate={upToDate} />
      </div>
      {similar.length > 0 && <section className="similar-products"><div className="section-heading"><h2>{copy.similar}</h2></div><ProductGrid products={similar} /></section>}
    </main>
  );
}

function ProductPurchase({ product, upToDate }: { product: Product; upToDate: boolean }) {
  const { data, cartItems, addToCart, navigate } = useApp();
  const showToast = useToast();
  const actions = useRef<HTMLDivElement>(null);
  const sizePicker = useRef<HTMLDivElement>(null);
  const [sizeId, setSizeId] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [actionsVisible, setActionsVisible] = useState(true);

  // Asıl düğme ekrandan çıkınca telefonda altta sabit satın alma çubuğu görünür.
  useEffect(() => {
    if (!actions.current) return;
    const observer = new IntersectionObserver(([entry]) => setActionsVisible(entry.isIntersecting));
    observer.observe(actions.current);
    return () => observer.disconnect();
  }, []);

  if (!data) return null;
  const { products: copy, cart, footer } = data.content;
  // Tek ölçülü üründe seçim beklenmez.
  const size = product.sizes.length === 1 ? product.sizes[0] : product.sizes.find((item) => item.sizeOptionId === sizeId);
  const inCart = cartItems.filter((item) => item.product.id === product.id);
  const inCartCount = inCart.reduce((sum, item) => sum + item.quantity, 0);
  const sizeInCart = inCart.find((item) => item.size.sizeOptionId === size?.sizeOptionId)?.quantity ?? 0;
  const available = size ? Math.max(0, size.stockQuantity - sizeInCart) : 1;
  const sellable = isSellable(product);
  const canAdd = sellable && available > 0;
  const selected = Math.min(quantity, Math.max(1, available));
  const add = async () => {
    if (!size) {
      setSizeError(copy.chooseSize);
      sizePicker.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      sizePicker.current?.querySelector<HTMLInputElement>('input:enabled')?.focus({ preventScroll: true });
      return;
    }
    setAdding(true);
    try {
      await addToCart(product, size, selected);
      setQuantity(1);
      showToast(selected > 1 ? `${selected} ${copy.addedManyToCart}` : copy.addedToCart, { actionLabel: copy.goToCart, onAction: () => navigate(ROUTES.CART) });
    } catch (caught) { showToast(caught instanceof Error ? caught.message : copy.addError, { tone: 'error' }); }
    finally { setAdding(false); }
  };
  const buttonLabel = canAdd ? copy.addToCart : sellable ? copy.allInCart : !product.active || product.stockStatus === 'PRE_ORDER' ? copy.notOnSale : copy.outOfStock;
  const price = <div className="detail-price"><strong>{formatCurrency(product.price)}</strong>{product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}</div>;

  return (
    <section className="detail-copy">
      <DocumentTitle title={product.name} />
      <ProductBadges product={product} className="detail-badges" />
      <div className="detail-heading"><h1>{product.name}</h1><FavoriteButton product={product} className="outlined" /></div>
      {price}
      <div ref={sizePicker}>
        {product.sizes.length > 0 && <SizePicker sizes={product.sizes} selectedId={size?.sizeOptionId ?? ''} label={copy.size} soldOutLabel={copy.sizeSoldOut} error={sizeError} onChange={(id) => { setSizeId(id); setSizeError(''); setQuantity(1); }} />}
      </div>
      <div className="detail-actions" ref={actions}>
        {canAdd && <QuantityControl value={selected} max={available} label={cart.quantityLabel} decreaseLabel={cart.decrease} increaseLabel={cart.increase} onChange={setQuantity} />}
        <PrimaryButton disabled={!canAdd || !upToDate || adding} onClick={() => void add()}>{buttonLabel}</PrimaryButton>
      </div>
      {inCartCount > 0 && <p className="detail-in-cart">{copy.inCart} {inCartCount} {cart.quantity}. <button className="text-link" onClick={() => navigate(ROUTES.CART)}>{copy.goToCart}</button></p>}
      <ul className="detail-facts">
        {[shippingText(data.shipping), footer.payment, footer.gift].map((fact) => <li key={fact}><Icon name="check" size={18} />{fact}</li>)}
      </ul>
      {product.description && <><h2>{copy.description}</h2><p>{product.description}</p></>}
      <p className="detail-meta">{product.sku && <span>{copy.sku}: {product.sku}</span>}<button className="text-link" onClick={() => navigate(`${LEGAL_PREFIX}${LEGAL_SLUGS.RETURNS}`)}>{footer.returns}</button></p>
      {canAdd && !actionsVisible && <div className="buy-bar">{price}<PrimaryButton fullWidth={false} disabled={!upToDate || adding} onClick={() => void add()}>{copy.addToCart}</PrimaryButton></div>}
    </section>
  );
}
