import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { PrimaryButton } from '../components/PrimaryButton';
import { APP_CONFIG } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { formatCurrency } from '../utils/formatters';
import { useRuntime } from '../context/RuntimeContext';

export function ProductDetailPage({ productId }: { productId: string }) {
  const { data, addToCart, user } = useApp();
  const { services } = useRuntime();
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const product = data?.products.find((item) => item.slug === productId || item.id === productId);
  useEffect(() => { if (user && product) void services.favorites.check(product.id).then(setFavorite); }, [product, services, user]);
  if (!data) return null;
  if (!product) return null;
  const copy = data.content.products;
  const add = async () => { await addToCart(product); setAdded(true); window.setTimeout(() => setAdded(false), APP_CONFIG.feedbackDurationMs); };
  const toggleFavorite = async () => { if (favorite) await services.favorites.remove(product.id); else await services.favorites.add(product.id); setFavorite((value) => !value); };
  return (
    <main className="product-detail-page">
      <div className="detail-image"><img src={product.imageUrl} alt={product.name} /></div>
      <section className="detail-copy"><span className="detail-eyebrow">{copy.detail}</span><h1>{product.name}</h1><div className="detail-price">{product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}<strong>{formatCurrency(product.price)}</strong></div><div className="detail-rule" /><h2>{copy.description}</h2><p>{product.description}</p><div className="detail-actions"><PrimaryButton disabled={product.stockStatus === 'OUT_OF_STOCK'} onClick={() => void add()}>{product.stockStatus === 'OUT_OF_STOCK' ? copy.outOfStock : added ? <><Icon name="check" size={17} />{copy.addedToCart}</> : copy.addToCart}</PrimaryButton>{user && <PrimaryButton variant="secondary" onClick={() => void toggleFavorite()}>{favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}</PrimaryButton>}</div></section>
    </main>
  );
}
