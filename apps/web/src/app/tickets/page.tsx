import { Suspense } from "react";
import { CatalogHero } from "@/features/catalog/catalog-hero";
import { FlightServiceSections } from "@/features/tickets/flight-service-sections";
import styles from "@/features/catalog/catalog-layout.module.css";

export default function TicketsPage() {
  return <main className={styles.page}><CatalogHero eyebrow="Flight options, clearly priced" title="Find a fare that takes you further." description="Explore one-way group flights, Umrah groups, and Umrah packages in one place." image="/hero-slider/fly-2.jpg" imageAlt="Passenger aircraft ready for departure" note="FLIGHTS · UMRAH GROUPS · PACKAGES" /><section className={styles.catalog} id="fares"><header className={styles.heading}><div><p className={styles.eyebrow}>Choose your journey</p><h2>Travel services</h2></div><p>Select a section to explore the travel option you need. Booking workflows will be connected in the next stage.</p></header><Suspense fallback={null}><FlightServiceSections audience="customer" /></Suspense></section></main>;
}
