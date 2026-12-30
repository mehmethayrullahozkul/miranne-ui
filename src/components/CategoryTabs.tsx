import { useApp } from '../hooks/useApp';
import { categoryRoute } from '../utils/categories';
import { Link } from './Link';

export function CategoryTabs() {
  const { data, selectedCategory } = useApp();
  if (!data) return null;

  return (
    <nav className="category-tabs" aria-label={data.content.header.productCategories}>
      {data.categories.map((category) => {
        const active = selectedCategory === category.id;
        return <Link className={active ? 'category-tab active' : 'category-tab'} aria-current={active ? 'page' : undefined} key={category.id} to={categoryRoute(category)}>{category.label}</Link>;
      })}
    </nav>
  );
}
