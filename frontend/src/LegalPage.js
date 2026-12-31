import { CONTACT_EMAIL, legalCopy } from './legalContent';
import { markPageSlide } from './microInteractions';

export default function LegalPage({ kind, lang, homeHref }) {
  const page = legalCopy[kind][lang];

  return (
    <main className="legal-page" id="legal" data-testid={`legal-${kind}`}>
      <article className="section-container legal-inner">
        <a className="legal-back" href={homeHref} data-testid="legal-home" onClick={() => markPageSlide('back')}>
          {page.back}
        </a>
        <p className="section-overline">{page.overline}</p>
        <h1 className="section-headline">{page.title}</h1>
        <p className="legal-updated">{page.updated}</p>
        {page.intro.map((paragraph) => (
          <p className="legal-text" key={paragraph}>{paragraph}</p>
        ))}
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {(section.paragraphs || []).map((paragraph) => (
              <p className="legal-text" key={paragraph}>{paragraph}</p>
            ))}
            {section.list && (
              <ul>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.email && (
              <p className="legal-text">
                <a className="legal-mail" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </p>
            )}
          </section>
        ))}
        <a className="legal-back legal-back-bottom" href={homeHref} onClick={() => markPageSlide('back')}>
          {page.back}
        </a>
      </article>
    </main>
  );
}
