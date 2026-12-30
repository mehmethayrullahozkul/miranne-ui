import type { ReactNode } from 'react';
import { PageTitle } from '../components/PageTitle';
import { PrimaryButton } from '../components/PrimaryButton';
import { ListSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useStoreInfo } from '../hooks/useStoreInfo';
import { phoneHref } from '../utils/phone';

export function ContactPage() {
  const { data, navigate } = useApp();
  const { info, error } = useStoreInfo();
  if (!data) return null;
  const copy = data.content.contact;

  return (
    <main className="info-page">
      <PageTitle title={copy.title} subtitle={copy.subtitle} />
      {error && <p className="page-error" role="alert">{error}</p>}
      {!info && !error && <ListSkeleton label={copy.loading} />}
      {info && <>
        <InfoList rows={[
          [copy.email, info.email && <a href={`mailto:${info.email}`}>{info.email}</a>],
          [copy.phone, info.phone && <a href={phoneHref(info.phone)}>{info.phone}</a>],
          [copy.workingHours, info.workingHours],
        ]} />
        <InfoList title={copy.companyTitle} rows={[
          [copy.legalName, info.legalName], [copy.address, info.address], [copy.taxOffice, info.taxOffice], [copy.taxNumber, info.taxNumber],
        ]} />
      </>}
      <section className="info-callout">
        <p>{copy.trackingHint}</p>
        <PrimaryButton variant="secondary" fullWidth={false} onClick={() => navigate(ROUTES.TRACK_ORDER)}>{copy.trackingAction}</PrimaryButton>
      </section>
    </main>
  );
}

/** Doldurulmamış bilgi gösterilmez; hiçbiri dolu değilse başlık da görünmez. */
function InfoList({ title, rows }: { title?: string; rows: Array<[label: string, value: ReactNode]> }) {
  const filled = rows.filter(([, value]) => value);
  if (!filled.length) return null;
  return (
    <>
      {title && <h2>{title}</h2>}
      <dl className="info-list">{filled.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </>
  );
}
