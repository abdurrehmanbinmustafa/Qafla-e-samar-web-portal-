import Image from "next/image";
import styles from "./catalog-hero.module.css";

type CatalogHeroProps = { eyebrow: string; title: string; description: string; image: string; imageAlt: string; note: string };

export function CatalogHero({ eyebrow, title, description, image, imageAlt, note }: CatalogHeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.image}><Image src={image} alt={imageAlt} fill priority sizes="100vw" /></div>
      <div className={styles.overlay} />
      <div className={styles.inner}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.description}>{description}</p>
      </div>
      <div className={styles.note}>{note}</div>
    </section>
  );
}