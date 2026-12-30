import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { categoryRoute } from '../utils/categories';
import { Icon } from './Icon';
import { Link } from './Link';

export function AppHeader() {
  const { data, cartCount, drawerOpen, selectedCategory, setDrawerOpen } = useApp();
  if (!data) return null;
  const { header } = data.content;

  return (
    <header className="app-header">
      <button className="icon-button" aria-label={header.menu} aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls="side-menu" onClick={() => setDrawerOpen(true)}><Icon name="menu" size={19} /></button>
      <Link className="brand-link" aria-label={`${data.content.brandName}, ${header.home.toLocaleLowerCase('tr-TR')}`} to={ROUTES.HOME}>{data.content.brandName}</Link>
      <nav className="desktop-nav" aria-label={header.categories}>
        {data.categories.slice(0, 6).map((category) => (
          <Link key={category.id} aria-current={selectedCategory === category.id ? 'page' : undefined} to={categoryRoute(category)}>{category.label}</Link>
        ))}
      </nav>
      <div className="header-actions">
        <Link className="icon-button" aria-label={header.search} to={ROUTES.SEARCH}><Icon name="search" size={20} /></Link>
        <Link className="icon-button" aria-label={header.account} to={ROUTES.PROFILE}><Icon name="user" size={21} /></Link>
        <Link className="icon-button badge-button" aria-label={cartCount > 0 ? `${header.cart}, ${cartCount} ürün` : header.cart} to={ROUTES.CART}>
          <Icon name="bag" size={21} />
          {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
        </Link>
      </div>
    </header>
  );
}
