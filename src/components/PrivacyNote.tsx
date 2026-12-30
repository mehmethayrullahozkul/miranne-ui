import { LEGAL_PREFIX, LEGAL_SLUGS, LEGAL_TITLES } from '../constants/app';
import { content } from '../content/storefrontContent';

/** Kişisel veri istenen formlarda KVKK metnine bağlantı. Doldurulan form kaybolmasın diye yeni sekmede açılır. */
export function PrivacyNote() {
  const { privacyNote, newTab } = content.legal;
  return <p className="privacy-note">{privacyNote} <a href={`#${LEGAL_PREFIX}${LEGAL_SLUGS.PRIVACY}`} target="_blank" rel="noopener">{LEGAL_TITLES.PRIVACY}<span className="visually-hidden"> {newTab}</span></a></p>;
}
