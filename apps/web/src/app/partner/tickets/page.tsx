import { Suspense } from "react";
import { CatalogHero } from "@/features/catalog/catalog-hero";
import { FlightServiceSections } from "@/features/tickets/flight-service-sections";
import styles from "@/features/catalog/catalog-layout.module.css";

export default function PartnerTicketsPage() {
  return <main className={styles.page}><CatalogHero eyebrow="Partner flight fares" title="Options for the journeys you manage." description="Explore one-way group flights, Umrah groups, and Umrah packages for your customers and teams." image="/hero-slider/fly-1.jpg" imageAlt="Commercial aircraft during a flight" note="PARTNER FARES · UMRAH GROUPS · PACKAGES" /><section className={styles.catalog} id="fares"><header className={styles.heading}><div><p className={styles.eyebrow}>Partner travel desk</p><h2>Travel services</h2></div><p>Select a section to explore the right option for your customer or team. Booking workflows will be connected in the next stage.</p></header><Suspense fallback={null}><FlightServiceSections audience="partner" /></Suspense></section></main>;
}
