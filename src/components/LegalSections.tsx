import type { LegalText } from '../models';

/** Yasal metnin başlıkları ve paragrafları. Başlıklar bulundukları yere göre h2 ya da h4 olur. */
export function LegalSections({ sections, heading: Heading = 'h2' }: { sections: LegalText['sections']; heading?: 'h2' | 'h4' }) {
  return (
    <>
      {sections.map((section, index) => (
        <section key={index} className="legal-section">
          {section.heading && <Heading>{section.heading}</Heading>}
          {section.paragraphs.map((paragraph, position) => <p key={position}>{paragraph}</p>)}
        </section>
      ))}
    </>
  );
}
