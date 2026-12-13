import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function CategoryTabs() {
  const { data, route, selectedCategory, navigate } = useApp();
  if (!data) return null;
  const onProducts = route.split('?')[0] === ROUTES.PRODUCTS;

  return (
    <nav className="category-tabs" aria-label={data.content.header.categories}>
      {data.categories.map((category) => {
        const active = onProducts && selectedCategory === category.id;
        return <button className={active ? 'category-tab active' : 'category-tab'} aria-current={active ? 'page' : undefined} key={category.id} onClick={() => navigate(`${ROUTES.PRODUCTS}?category=${encodeURIComponent(category.id)}`)}>{category.label}</button>;
      })}
    </nav>
  );
}
