import { useApp } from '../hooks/useApp';
import { categoryRoute } from '../utils/categories';
import { PHOTO_FRAMES } from '../utils/photoFrames';
import { Link } from './Link';
import { Photo } from './Photo';

/** Yönetim panelinde öne çıkarılan kategoriler; yuvarlak fotoğraflar aynı ipe dizilir. */
export function CategoryString() {
  const { data } = useApp();
  if (!data) return null;
  const categories = [...data.categories, ...data.subcategories].filter((category) => category.featured);
  if (!categories.length) return null;

  return (
    <nav className="category-string" aria-label={data.content.header.featuredCategories}>
      {categories.map((category) => (
        <Link key={category.id} to={categoryRoute(category)}>
          <span className="category-charm">{category.image && <Photo image={category.image} frame={PHOTO_FRAMES.categoryCharm} alt="" />}</span>
          {category.label}
        </Link>
      ))}
    </nav>
  );
}
