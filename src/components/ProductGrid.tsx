import type { Product } from '../models';
import { ProductCard } from './ProductCard';

/** Geniş ekranda bir satırdaki ürün sayısı. */
const FIRST_ROW = 4;

/** `aboveFold`: sayfanın üst kısmındaki listenin ilk satırı, kaydırma beklenmeden yüklenir. */
export function ProductGrid({ products, aboveFold = false }: { products: Product[]; aboveFold?: boolean }) {
  return <div className="product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} eager={aboveFold && index < FIRST_ROW} />)}</div>;
}
