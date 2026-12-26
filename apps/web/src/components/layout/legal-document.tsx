import Link from "next/link";
import styles from "./legal-document.module.css";

export type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

type LegalDocumentProps = {
  eyebrow: string;
  title: string;
  summary: string;
  sections: LegalSection[];
};

export function LegalDocument({ eyebrow, title, summary, sections }: LegalDocumentProps) {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1>{title}</h1>
          <p className={styles.summary}>{summary}</p>
          <p className={styles.updated}>Last updated: 17 October 2026</p>
        </div>
      </header>

      <div className={styles.document}>
        <aside className={styles.sidebar} aria-label="On this page">
          <p className={styles.sidebarTitle}>On this page</p>
          <nav>
            {sections.map((section, index) => (
              <a key={section.title} href={`#legal-section-${index + 1}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </a>
            ))}
          </nav>
          <details className={styles.mobileContents}>
            <summary>
              <span>On this page</span>
              <span>{sections.length} sections</span>
            </summary>
            <nav>
              {sections.map((section, index) => (
                <a key={section.title} href={`#legal-section-${index + 1}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </a>
              ))}
            </nav>
          </details>
          <div className={styles.helpCard}>
            <span>Need a hand?</span>
            <p>Our team can help clarify a policy or travel request.</p>
            <Link href="/contact">Contact our team <span aria-hidden="true">→</span></Link>
          </div>
        </aside>

        <article className={styles.sections}>
          {sections.map((section, index) => (
            <section
              className={styles.section}
              id={`legal-section-${index + 1}`}
              key={section.title}
            >
              <div className={styles.sectionNumber}>{String(index + 1).padStart(2, "0")}</div>
              <div className={styles.sectionContent}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets ? (
                  <ul>
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
          <div className={styles.contactNote}>
            <strong>Questions about this information?</strong>
            <span>Reach Qafla-e-Samar (PVT) Ltd at <a href="mailto:Qafla.e.samar@gmail.com">Qafla.e.samar@gmail.com</a> or <a href="tel:+923390971125">+92 339 0971125</a>.</span>
          </div>
        </article>
      </div>
    </main>
  );
}
