import { useEffect, useState } from 'react';
import { LegalSections } from '../components/LegalSections';
import { PageTitle } from '../components/PageTitle';
import { ListSkeleton } from '../components/Skeleton';
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalTextType } from '../constants/app';
import { useRuntime } from '../context/RuntimeContext';
import { useApp } from '../hooks/useApp';
import type { LegalText } from '../models';
import { formatLongDate } from '../utils/formatters';

const TYPES = Object.keys(LEGAL_SLUGS) as LegalTextType[];

/** Yönetim panelinden düzenlenen yasal metinler için ortak sayfa. */
export function LegalPage({ slug }: { slug: string }) {
  const { data } = useApp();
  const { services } = useRuntime();
  const type = TYPES.find((item) => LEGAL_SLUGS[item] === slug);
  const [text, setText] = useState<LegalText | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setText(null);
    setError('');
    if (!type) return;
    services.store.getLegalText(type)
      .then((result) => { if (active) setText(result); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'Metin yüklenemedi.'); });
    return () => { active = false; };
  }, [services.store, type]);

  if (!data) return null;
  const copy = data.content.legal;
  if (error || !type) return <main className="info-page"><PageTitle title={copy.errorTitle} /><p className="page-error" role="alert">{error || copy.notFound}</p></main>;
  if (!text) return <main className="info-page" aria-busy="true"><ListSkeleton label={copy.loading} /></main>;

  return (
    <main className="info-page">
      <PageTitle title={LEGAL_TITLES[type]} subtitle={`${copy.updatedAt} ${formatLongDate(text.publishedAt)}`} />
      {text.draft && <p className="info-draft" role="note">{copy.draft}</p>}
      <LegalSections sections={text.sections} />
    </main>
  );
}
