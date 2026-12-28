import { useEffect, useState } from 'react';
import { PageTitle } from '../components/PageTitle';
import { ListSkeleton } from '../components/Skeleton';
import { SHIPPING_TEXT_PLACEHOLDER } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { LegalDocument } from '../models';
import { formatLongDate } from '../utils/formatters';
import { shippingText } from '../utils/shipping';

/** Teslimat ve iade, mesafeli satış sözleşmesi ve KVKK metinleri için ortak sayfa. */
export function LegalPage({ slug }: { slug: string }) {
  const { data } = useApp();
  const { services } = useRuntime();
  const [document, setDocument] = useState<LegalDocument | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setDocument(null);
    setError('');
    services.store.getLegalDocument(slug)
      .then((result) => { if (active) setDocument(result); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Metin yüklenemedi.'); });
    return () => { active = false; };
  }, [services.store, slug]);

  if (!data) return null;
  const copy = data.content.legal;
  if (error) return <main className="info-page"><PageTitle title={copy.errorTitle} /><p className="page-error" role="alert">{error}</p></main>;
  if (!document) return <main className="info-page"><ListSkeleton label={copy.loading} /></main>;

  return (
    <main className="info-page">
      <PageTitle title={document.title} subtitle={`${copy.updatedAt} ${formatLongDate(document.updatedAt)}`} />
      {document.draft && <p className="info-draft" role="note">{copy.draft}</p>}
      {document.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph.replace(SHIPPING_TEXT_PLACEHOLDER, shippingText(data.shipping))}</p>)}
        </section>
      ))}
    </main>
  );
}
