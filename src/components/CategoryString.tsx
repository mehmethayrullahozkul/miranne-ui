import { useApp } from '../hooks/useApp';
import { filtersRoute } from '../utils/catalog';

/** Yönetim panelinde öne çıkarılan kategoriler; yuvarlak fotoğraflar aynı ipe dizilir. */
export function CategoryString() {
  const { data, navigate } = useApp();
  if (!data) return null;
  const categories = [...data.categories, ...data.subcategories].filter((category) => category.featured);
  if (!categories.length) return null;

  return (
    <nav className="category-string" aria-label={data.content.header.categories}>
      {categories.map(({ id, parentId, label, imageUrl }) => (
        <button key={id} onClick={() => navigate(filtersRoute(parentId ? { category: parentId, subcategory: id } : { category: id }))}>
          <span className="category-charm">{imageUrl && <img src={imageUrl} alt="" />}</span>
          {label}
        </button>
      ))}
    </nav>
  );
}
