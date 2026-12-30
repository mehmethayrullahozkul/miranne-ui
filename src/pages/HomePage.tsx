import { CategoryString } from '../components/CategoryString';
import { DocumentTitle } from '../components/DocumentTitle';
import { EmptyState } from '../components/EmptyState';
import { Hero } from '../components/Hero';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProductGrid } from '../components/ProductGrid';
import { ProductGridSkeleton } from '../components/Skeleton';
import { FEATURED_LIMIT, ROUTES } from '../constants/app';
import { storyImage } from '../content/storefrontContent';
import { useApp } from '../hooks/useApp';
import { useProducts } from '../hooks/useProducts';
import { filtersRoute } from '../utils/catalog';

const NEW_LIMIT = 4;

export function HomePage() {
  const { data, navigate } = useApp();
  const featured = useProducts({ featured: true, size: FEATURED_LIMIT });
  const newest = useProducts({ featured: false, sort: 'NEWEST', size: NEW_LIMIT });
  if (!data) return null;
  const { home } = data.content;
  const newProducts = newest.page?.content ?? [];
  const featuredProducts = () => {
    if (featured.error) return <p className="page-error" role="alert">{featured.error}</p>;
    if (!featured.page) return <ProductGridSkeleton />;
    return featured.page.content.length
      ? <ProductGrid products={featured.page.content} />
      : <EmptyState title={home.collectionEmpty} actionLabel={home.heroAction} onAction={() => navigate(ROUTES.PRODUCTS)} />;
  };

  return (
    <main>
      <DocumentTitle />
      <Hero />
      <CategoryString />
      <section className="content-section">
        <div className="section-heading"><h2>{home.collectionTitle}</h2><button className="text-link" onClick={() => navigate(ROUTES.PRODUCTS)}>{home.collectionAction}</button></div>
        {featuredProducts()}
      </section>
      {newProducts.length === NEW_LIMIT && (
        <section className="content-section new-products">
          <div className="section-heading"><h2>{home.newTitle}</h2><button className="text-link" onClick={() => navigate(filtersRoute({ sort: 'newest' }))}>{home.collectionAction}</button></div>
          <ProductGrid products={newProducts} />
        </section>
      )}
      <section className="story-panel" id="about">
        <div className="story-image"><img src={storyImage} alt="" loading="lazy" /></div>
        <div className="story-copy"><h2>{home.aboutTitle}</h2><p>{home.aboutText}</p><PrimaryButton fullWidth={false} onClick={() => navigate(ROUTES.PRODUCTS)}>{home.aboutAction}</PrimaryButton></div>
      </section>
      <section className="help-panel">
        <div><h2>{home.helpTitle}</h2><p>{home.helpText}</p></div>
        <PrimaryButton variant="secondary" fullWidth={false} onClick={() => navigate(ROUTES.TRACK_ORDER)}>{home.helpAction}</PrimaryButton>
      </section>
    </main>
  );
}
