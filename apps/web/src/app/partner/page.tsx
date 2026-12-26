import Image from "next/image";
import Link from "next/link";
import { PartnerRequestForm } from "@/features/account/partner-request-form";
import styles from "./partner-page.module.css";

export default function PartnerPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="partner-title">
        <div className={styles.heroImage}>
          <Image src="/hero-slider/fly-1.jpg" alt="Air travel representing connected travel partnerships" fill priority sizes="100vw" />
        </div>
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Partnership, thoughtfully managed</p>
          <h1 id="partner-title">Build better journeys together.</h1>
          <p className={styles.heroDescription}>
            Join a travel network built around clear communication, coordinated service, and practical support for the journeys your clients depend on.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.goldButton} href="#partner-request">Start a partner request <span aria-hidden="true">-&gt;</span></Link>
            <span className={styles.heroNote}>For agencies, agents, and organisations</span>
          </div>
        </div>
        <div className={styles.heroIndex} aria-hidden="true"><span>01</span><span>PARTNER WITH QAFLA</span></div>
      </section>

      <section className={styles.applicationSection} id="partner-request" aria-labelledby="application-title">
        <aside className={styles.introPanel}>
          <p className={styles.sectionEyebrow}>A network built on trust</p>
          <h2 id="application-title">A clearer way to work together.</h2>
          <p>Whether you?셱e an independent agent, a travel agency, or a corporate team, we?셪l work with you to understand your business and the support you need.</p>
          <ul className={styles.partnerBenefits}>
            <li><span>01</span><div><strong>Coordinated travel support</strong><p>Bring flights, stays, Umrah, and tours into one working relationship.</p></div></li>
            <li><span>02</span><div><strong>Clear communication</strong><p>Know what information is needed and what happens after you apply.</p></div></li>
            <li><span>03</span><div><strong>A human point of contact</strong><p>Connect with a team that understands travel operations and client needs.</p></div></li>
          </ul>
          <div className={styles.partnerAssurance}><span aria-hidden="true">↗</span> Every request is reviewed by our team.</div>
        </aside>

        <div className={styles.formCard}>
          <div className={styles.formCardHeading}>
            <div>
              <p className={styles.formEyebrow}>Partner application</p>
              <h2>Tell us about your business.</h2>
            </div>
            <span className={styles.formStep}>01 <i>/ 01</i></span>
          </div>
          <p className={styles.formLead}>Share your details and our team will review your request.</p>
          <PartnerRequestForm />
        </div>
      </section>

      <section className={styles.contactCta} aria-label="Contact Qafla-e-Samar (PVT) Ltd">
        <div className={styles.contactCtaInner}>
          <div>
            <p className={styles.sectionEyebrow}>We?셱e happy to help</p>
            <h2>If you have any query, please contact us.</h2>
          </div>
          <div className={styles.contactActions}>
            <Link className={styles.outlineButton} href="/contact">Contact Us</Link>
            <Link className={styles.goldButton} href="/contact">Get in Touch <span aria-hidden="true">-&gt;</span></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
