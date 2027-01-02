import { useEffect, useRef, useState } from 'react';
import { ProductBadges } from '../components/Badge';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { FavoriteButton } from '../components/FavoriteButton';
import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProductGallery } from '../components/ProductGallery';
import { ProductGrid } from '../components/ProductGrid';
import { QuantityControl } from '../components/QuantityControl';
import { SizePicker } from '../components/SizePicker';
import { APP_CONFIG, LEGAL_PREFIX, LEGAL_SLUGS, LEGAL_TITLES, ROUTES, SHIPPING_DAYS } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useToast } from '../context/ToastContext';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { categoryPathOf, categoryRoute } from '../utils/categories';
import { formatCurrency } from '../utils/formatters';
import { scrollMotion } from '../utils/pageFocus';
import { shippingText } from '../utils/shipping';
import { isSellable } from '../utils/stock';

/** Geri dönünce öneriler beklemeden çizilir ve kaydırma konumu korunur. */
const loadedSimilar = new Map<string, Product[]>();

export function ProductDetailPage({ slug }: { slug: string }) {
  const { data } = useApp();
  const { services } = useRuntime();
  // Listeden gelindiyse ürün hemen çizilir; güncel fiyat ve stok gelene kadar sepete eklenemez.
  const [product, setProduct] = useState(() => services.catalog.getLoadedProduct(slug));
  const [upToDate, setUpToDate] = useState(false);
  const [similar, setSimilar] = useState(() => loadedSimilar.get(slug) ?? []);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    services.catalog.getProduct(slug)
      .then((item) => { if (active) { setProduct(item); setUpToDate(true); } })
      .catch((error) => { if (active) setLoadError(error instanceof Error ? error.message : 'Ürün yüklenemedi.'); });
    // Öneriler yüklenemezse bölüm hiç görünmez; ürün sayfası etkilenmez.
    services.catalog.getSimilarProducts(slug).then((items) => { loadedSimilar.set(slug, items); if (active) setSimilar(items); }).catch(() => undefined);
    return () => { active = false; };
  }, [slug, services.catalog]);

  if (!data) return null;
  const copy = data.content.products;
  if (loadError) return <main className="page-with-padding"><EmptyState title={copy.notFound} text={loadError} actionLabel={copy.showAll} actionRoute={ROUTES.PRODUCTS} /></main>;
  if (!product) return <main className="product-detail-page" aria-busy="true"><div className="product-detail"><span className="skeleton detail-image" /><div className="detail-copy"><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line short" /></div></div></main>;

  const parents = [{ label: copy.title, route: ROUTES.PRODUCTS }, ...categoryPathOf(product.categoryId, [...data.categories, ...data.subcategories]).map((category) => ({ label: category.label, route: categoryRoute(category) }))];

  return (
    <main className="product-detail-page">
      <nav className="breadcrumb" aria-label={copy.breadcrumb}>
        <ol>
          {parents.map(({ label, route }) => <li key={route}><Link to={route}>{label}</Link><Icon name="chevron" size={14} /></li>)}
          <li aria-current="page">{product.name}</li>
        </ol>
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
  /** Son eklemenin anı; düğmede kısa süre "Sepete Eklendi" yazar. */
  const [addedAt, setAddedAt] = useState(0);
  const [actionsVisible, setActionsVisible] = useState(true);

  useEffect(() => {
    if (!addedAt) return;
    const timer = window.setTimeout(() => setAddedAt(0), APP_CONFIG.addedLabelDurationMs);
    return () => window.clearTimeout(timer);
  }, [addedAt]);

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
  const askForSize = () => {
    setSizeError(copy.chooseSize);
    sizePicker.current?.scrollIntoView({ behavior: scrollMotion(), block: 'center' });
    sizePicker.current?.querySelector<HTMLInputElement>('input:enabled')?.focus({ preventScroll: true });
  };
  const add = async () => {
    if (!size) return askForSize();
    setAdding(true);
    try {
      await addToCart(product, size, selected);
      setQuantity(1);
      setAddedAt(Date.now());
      showToast(selected > 1 ? `${selected} ${copy.addedManyToCart}` : copy.addedToCart, { actionLabel: copy.goToCart, actionRoute: ROUTES.CART, shownInCartPanel: true });
    } catch (caught) { showToast(caught instanceof Error ? caught.message : copy.addError, { tone: 'error' }); }
    finally { setAdding(false); }
  };
  /** Ödemeye geçer. Bu ölçü zaten sepetteyse yalnızca eksik kalan adet eklenir; aynı ürün iki kez alınmaz. */
  const buyNow = async () => {
    if (!size) return askForSize();
    setAdding(true);
    try {
      const missing = selected - sizeInCart;
      if (missing > 0) await addToCart(product, size, missing);
      navigate(ROUTES.CHECKOUT);
    } catch (caught) { showToast(caught instanceof Error ? caught.message : copy.addError, { tone: 'error' }); setAdding(false); }
  };
  const buttonLabel = canAdd ? copy.addToCart : sellable ? copy.allInCart : !product.active || product.stockStatus === 'PRE_ORDER' ? copy.notOnSale : copy.outOfStock;
  const added = addedAt > 0;
  const addClass = `add-button ${added ? 'added' : ''}`;
  const addLabel = <span className="add-label" key={addedAt}>{added ? <><Icon name="check" size={20} />{copy.addedLabel}</> : <>{canAdd && <Icon name="bag" size={20} />}{buttonLabel}</>}</span>;
  const preparation = product.preparationDays > 0 ? [`${copy.deliveryBefore} ${product.preparationDays + SHIPPING_DAYS} ${copy.deliveryAfter}`, `${copy.preparationBefore} ${product.preparationDays} ${copy.preparationAfter}`] : [];
  const price = <div className="detail-price"><strong>{formatCurrency(product.price)}</strong>{product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}</div>;

  return (
    <section className="detail-copy">
      <DocumentTitle title={product.name} />
      <ProductBadges product={product} className="detail-badges" />
      <div className="detail-heading"><div><h1>{product.name}</h1>{product.sku && <p>{product.sku}</p>}</div><FavoriteButton product={product} className="outlined" /></div>
      {price}
      <div ref={sizePicker}>
        {product.sizes.length > 0 && <SizePicker sizes={product.sizes} selectedId={size?.sizeOptionId ?? ''} label={size ? `${copy.size}: ${size.name}` : copy.selectSize} soldOutLabel={copy.sizeSoldOut} error={sizeError} onChange={(id) => { setSizeId(id); setSizeError(''); setQuantity(1); }} />}
      </div>
      <div className="detail-actions" ref={actions}>
        {canAdd && <QuantityControl value={selected} max={available} label={cart.quantityLabel} decreaseLabel={cart.decrease} increaseLabel={cart.increase} onChange={setQuantity} />}
        <PrimaryButton className={addClass} aria-busy={adding} disabled={!canAdd || !upToDate || adding} onClick={() => void add()}>{addLabel}</PrimaryButton>
        {sellable && <PrimaryButton variant="secondary" disabled={!upToDate || adding} onClick={() => void buyNow()}>{copy.buyNow}</PrimaryButton>}
      </div>
      {inCartCount > 0 && <p className="detail-in-cart">{copy.inCart} {inCartCount} {cart.quantity}. <Link className="text-link" to={ROUTES.CART}>{copy.goToCart}</Link></p>}
      <ul className="detail-facts">
        {[...preparation, shippingText(data.shipping), footer.payment, footer.gift].map((fact) => <li key={fact}><Icon name="check" size={18} />{fact}</li>)}
      </ul>
      {product.description && <><h2>{copy.description}</h2><p>{product.description}</p></>}
      {product.material && <><h2>{copy.material}</h2><p>{product.material}</p></>}
      {product.careInstructions && <><h2>{copy.care}</h2><p className="detail-care">{product.careInstructions}</p></>}
      <p className="detail-meta"><Link className="text-link" to={`${LEGAL_PREFIX}${LEGAL_SLUGS.RETURNS}`}>{LEGAL_TITLES.RETURNS}</Link></p>
      {canAdd && !actionsVisible && <div className="buy-bar">{price}<PrimaryButton fullWidth={false} className={addClass} aria-busy={adding} disabled={!upToDate || adding} onClick={() => void add()}>{addLabel}</PrimaryButton></div>}
    </section>
  );
}
