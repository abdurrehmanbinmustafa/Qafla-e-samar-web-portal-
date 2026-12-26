import Image from "next/image";
import Link from "next/link";
import { UmrahPackageBrowser } from "@/features/umrah/umrah-package-browser";
import styles from "./umrah-page.module.css";

export default function UmrahPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="umrah-title">
        <div className={styles.heroImage}><Image src="/hero-slider/macca-1.jpg" alt="The Kaaba in Makkah" fill priority sizes="100vw" /></div>
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <p className={styles.heroEyebrow}>Journeys with meaning</p>
          <h1 id="umrah-title">A journey planned with care.</h1>
          <p>Explore Umrah packages with clear details, considered stays, and practical support from planning through departure.</p>
          <Link className={styles.heroLink} href="#packages">Explore packages <span aria-hidden="true">-&gt;</span></Link>
        </div>
        <div className={styles.heroCaption} aria-hidden="true">MAKKAH · MADINAH · Qafla-e-Samar (PVT) Ltd</div>
      </section>

      <section className={styles.catalog} id="packages" aria-labelledby="catalog-title">
        <header className={styles.catalogHeading}>
          <div><p className={styles.sectionEyebrow}>Find the right journey</p><h2 id="catalog-title">Umrah packages</h2></div>
          <p>Review package details and pricing from the latest available catalog.</p>
        </header>
        <UmrahPackageBrowser />
      </section>
    </main>
  );
}
