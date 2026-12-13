import { useFavorites } from '../context/FavoritesContext';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { Icon } from './Icon';

export function FavoriteButton({ product, className = '' }: { product: Product; className?: string }) {
  const { data } = useApp();
  const { isFavorite, toggle } = useFavorites();
  if (!data) return null;
  return (
    <button className={`icon-button favorite-button ${className}`} aria-pressed={isFavorite(product.id)} aria-label={`${data.content.products.favorite}: ${product.name}`} onClick={() => toggle(product)}>
      <Icon name="heart" size={21} />
    </button>
  );
}
