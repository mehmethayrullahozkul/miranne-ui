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
        <dl className="info-list">
          <div><dt>{copy.email}</dt><dd><a href={`mailto:${info.email}`}>{info.email}</a></dd></div>
          <div><dt>{copy.phone}</dt><dd><a href={phoneHref(info.phone)}>{info.phone}</a></dd></div>
          <div><dt>{copy.workingHours}</dt><dd>{info.workingHours}</dd></div>
        </dl>
        <h2>{copy.companyTitle}</h2>
        <dl className="info-list">
          <div><dt>{copy.legalName}</dt><dd>{info.legalName}</dd></div>
          <div><dt>{copy.address}</dt><dd>{info.address}</dd></div>
          <div><dt>{copy.tax}</dt><dd>{info.taxOffice}, {info.taxNumber}</dd></div>
        </dl>
      </>}
      <section className="info-callout">
        <p>{copy.trackingHint}</p>
        <PrimaryButton variant="secondary" fullWidth={false} onClick={() => navigate(ROUTES.TRACK_ORDER)}>{copy.trackingAction}</PrimaryButton>
      </section>
    </main>
  );
}
