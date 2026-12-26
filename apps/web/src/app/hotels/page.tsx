import { CatalogHero } from "@/features/catalog/catalog-hero";
import { HotelList } from "@/features/hotels/hotel-list";
import styles from "@/features/catalog/catalog-layout.module.css";

export default function HotelsPage() {
  return <main className={styles.page}><CatalogHero eyebrow="Stay, well considered" title="A better stay makes the journey." description="Explore hotel options selected for comfort, location, and the kind of support that makes travel feel easier." image="/hero-slider/madina-3.jpg" imageAlt="A hotel destination in Madinah" note="STAYS FOR THE JOURNEYS THAT MATTER" /><section className={styles.catalog} id="stays"><header className={styles.heading}><div><p className={styles.eyebrow}>Find your place</p><h2>Selected hotel stays</h2></div><p>Compare locations, guest ratings, and nightly pricing from our available hotel collection.</p></header><HotelList /></section></main>;
}
