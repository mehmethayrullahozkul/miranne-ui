import { LEGAL_TITLES } from '../constants/app';
import { content } from '../content/storefrontContent';
import type { OrderTexts } from '../hooks/useOrderTexts';
import { LegalSections } from './LegalSections';
import { PrimaryButton } from './PrimaryButton';
import { PrivacyNote } from './PrivacyNote';

export const LEGAL_CONSENT_ID = 'legal-consent';

interface LegalConsentProps { texts: OrderTexts | null; failed: boolean; accepted: boolean; error: string; onReload: () => void; onChange: (accepted: boolean) => void }

/** Ödeme sayfasında ön bilgilendirme formu, satış sözleşmesi ve onay kutusu. Kutu hiçbir zaman işaretli gelmez. */
export function LegalConsent({ texts, failed, accepted, error, onReload, onChange }: LegalConsentProps) {
  const copy = content.checkout;
  if (failed) return <div className="legal-consent" role="alert"><p className="page-error">{copy.legalError}</p><PrimaryButton type="button" variant="secondary" onClick={onReload}>{content.common.retry}</PrimaryButton></div>;
  if (!texts) return <p className="legal-consent" role="status">{copy.legalLoading}</p>;
  return (
    <section className="legal-consent" aria-label={copy.legalTitle}>
      {[texts.preInformation, texts.distanceSales].map((text) => (
        <details key={text.type}>
          <summary>{LEGAL_TITLES[text.type]}</summary>
          <div className="legal-consent-text" tabIndex={0} role="region" aria-label={LEGAL_TITLES[text.type]}>
            {text.draft && <p className="info-draft">{content.legal.draft}</p>}
            <LegalSections sections={text.sections} heading="h4" />
          </div>
        </details>
      ))}
      <label className="checkbox-field"><input id={LEGAL_CONSENT_ID} type="checkbox" required checked={accepted} aria-invalid={Boolean(error)} aria-describedby={error ? `${LEGAL_CONSENT_ID}-error` : undefined} onChange={(event) => onChange(event.target.checked)} />{copy.legalAccept}</label>
      {error && <p className="field-error" id={`${LEGAL_CONSENT_ID}-error`}>{error}</p>}
      <PrivacyNote />
    </section>
  );
}
