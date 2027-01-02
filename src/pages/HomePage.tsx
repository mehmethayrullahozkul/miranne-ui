import { CategoryString } from '../components/CategoryString';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { Hero } from '../components/Hero';
import { Link } from '../components/Link';
import { PrimaryLink } from '../components/PrimaryButton';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { FEATURED_LIMIT, ROUTES } from '../constants/app';
import { storyImage } from '../content/storefrontContent';
import { useApp } from '../hooks/useApp';
import { useProducts } from '../hooks/useProducts';
import { filtersRoute } from '../utils/catalog';

const NEW_LIMIT = 5;
/** Daha az yeni ürün varsa bölüm görünmez. */
const NEW_MINIMUM = 4;

export function HomePage() {
  const { data } = useApp();
  const featured = useProducts({ featured: true, size: FEATURED_LIMIT });
  const newest = useProducts({ featured: false, sort: 'NEWEST', size: NEW_LIMIT });
  if (!data) return null;
  const { home } = data.content;
  const newProducts = newest.page?.content ?? [];
  const featuredProducts = () => {
    if (featured.error) return <p className="page-error" role="alert">{featured.error}</p>;
    if (!featured.page) return <ProductGridSkeleton />;
    return featured.page.content.length
      ? <ProductGrid products={featured.page.content} aboveFold />
      : <EmptyState title={home.collectionEmpty} actionLabel={home.heroAction} actionRoute={ROUTES.PRODUCTS} />;
  };

  return (
    <main>
      <DocumentTitle />
      <Hero />
      <CategoryString />
      <section className="content-section">
        <div className="section-heading"><h2>{home.collectionTitle}</h2><Link className="text-link" to={ROUTES.PRODUCTS}>{home.collectionAction}</Link></div>
        {featuredProducts()}
      </section>
      {newProducts.length >= NEW_MINIMUM && (
        <section className="content-section new-products">
          <div className="section-heading"><h2>{home.newTitle}</h2><Link className="text-link" to={filtersRoute({ sort: 'newest' })}>{home.collectionAction}</Link></div>
          <ProductGrid products={newProducts} />
        </section>
      )}
      <section className="story-panel" id="about">
        <div className="story-image"><img src={storyImage} alt="" loading="lazy" /></div>
        <div className="story-copy"><h2>{home.aboutTitle}</h2><p>{home.aboutText}</p><PrimaryLink fullWidth={false} to={ROUTES.PRODUCTS}>{home.aboutAction}</PrimaryLink></div>
      </section>
      <section className="help-panel">
        <div><h2>{home.helpTitle}</h2><p>{home.helpText}</p></div>
        <PrimaryLink variant="secondary" fullWidth={false} to={ROUTES.TRACK_ORDER}>{home.helpAction}</PrimaryLink>
      </section>
    </main>
  );
}
