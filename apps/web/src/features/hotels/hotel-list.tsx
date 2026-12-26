"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Drawer } from "@/components/ui/drawer";
import { useAuth } from "@/features/auth/auth-context";
import { hotelService, type HotelRecord } from "@/services/hotel-service";
import styles from "./hotel-list.module.css";

type SortOrder = "featured" | "price-low" | "price-high" | "rating";
type HotelImage = { url: string; alt: string };

export function HotelList() {
  const { user, loading: authLoading } = useAuth();
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [city, setCity] = useState("ALL");
  const [stars, setStars] = useState("ALL");
  const [sort, setSort] = useState<SortOrder>("featured");
  const [loadedUserId, setLoadedUserId] = useState<string>();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [gallery, setGallery] = useState<{ name: string; images: HotelImage[]; index: number }>();

  useEffect(() => {
    if (authLoading || !user) return;

    let cancelled = false;
    hotelService.list().then((result) => {
      if (cancelled) return;
      setHotels(result.data);
      setError(undefined);
    }).catch((reason) => {
      if (cancelled) return;
      setError(reason instanceof Error ? reason.message : "Hotels could not be loaded.");
    }).finally(() => { if (!cancelled) setLoadedUserId(user.id); });

    return () => { cancelled = true; };
  }, [authLoading, user]);

  useEffect(() => {
    if (!gallery) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setGallery(undefined);
      if (event.key === "ArrowRight") setGallery((current) => current ? { ...current, index: (current.index + 1) % current.images.length } : current);
      if (event.key === "ArrowLeft") setGallery((current) => current ? { ...current, index: (current.index - 1 + current.images.length) % current.images.length } : current);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", handleKeyDown); };
  }, [gallery]);

  const cities = [...new Set(hotels.map((hotel) => hotel.city).filter(Boolean))].sort((first, second) => first.localeCompare(second));
  const filtered = hotels.filter((hotel) => (city === "ALL" || hotel.city === city) && (stars === "ALL" || hotel.stars >= Number(stars)));
  filtered.sort((first, second) => sort === "price-low" ? Number(first.nightlyPrice) - Number(second.nightlyPrice) : sort === "price-high" ? Number(second.nightlyPrice) - Number(first.nightlyPrice) : sort === "rating" ? second.stars - first.stars : Number(second.featured) - Number(first.featured));

  const resetFilters = () => { setCity("ALL"); setStars("ALL"); setSort("featured"); };
  const openGallery = (hotel: HotelRecord) => {
    const images = [...(hotel.media ?? [])]
      .filter((media) => media.url)
      .sort((first, second) => Number(second.isCover) - Number(first.isCover))
      .map((media) => ({ url: media.url, alt: media.altText ?? `${hotel.name}, ${hotel.city}` }));
    if (images.length) setGallery({ name: hotel.name, images, index: 0 });
  };
  const activeFilters = Number(city !== "ALL") + Number(stars !== "ALL") + Number(sort !== "featured");

  const filters = (
    <div className={styles.filters}>
      <label><span>Destination</span><select value={city} onChange={(event) => setCity(event.target.value)}><option value="ALL">All destinations</option>{cities.map((entry) => <option key={entry} value={entry}>{entry}</option>)}</select></label>
      <label><span>Guest rating</span><select value={stars} onChange={(event) => setStars(event.target.value)}><option value="ALL">Any rating</option><option value="3">3 stars &amp; above</option><option value="4">4 stars &amp; above</option><option value="5">5 stars</option></select></label>
      <label><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}><option value="featured">Featured first</option><option value="price-low">Lowest nightly price</option><option value="price-high">Highest nightly price</option><option value="rating">Guest rating</option></select></label>
      <button className={styles.clearButton} type="button" onClick={resetFilters}>Clear filters <span aria-hidden="true">×</span></button>
    </div>
  );

  if (authLoading || (user && loadedUserId !== user.id)) return <div className={styles.state}><span className={styles.spinner} />Loading available stays</div>;
  if (!user) return <div className={styles.state}><p className={styles.eyebrow}>Stay somewhere special</p><h3>Sign in to see available stays</h3><p>Current availability and member pricing are available with an active session.</p><Link className={styles.primaryAction} href="/login">Sign in to explore stays</Link></div>;
  if (error) return <div className={styles.errorState} role="alert"><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></div>;

  return (
    <div className={styles.workspace}>
      <div className={styles.toolbar}><p><strong>{filtered.length}</strong> stay{filtered.length === 1 ? "" : "s"} available</p><button className={styles.mobileFilterButton} type="button" onClick={() => setIsFilterOpen(true)}>Filters{activeFilters ? <span>{activeFilters}</span> : null}</button></div>
      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Filter hotel stays"><div className={styles.sidebarTitle}><span aria-hidden="true">↗</span><h2>Refine your stay</h2></div>{filters}</aside>
        {filtered.length ? <div className={styles.grid}>{filtered.map((hotel) => {
          const media = [...(hotel.media ?? [])].filter((item) => item.url).sort((first, second) => Number(second.isCover) - Number(first.isCover));
          const cover = media[0];
          return (
            <article className={styles.card} key={hotel.id}>
              <div className={styles.imageFrame}>
                {cover ? <button className={styles.imageButton} type="button" onClick={() => openGallery(hotel)} aria-label={`View photos of ${hotel.name}`}><Image src={cover.url} alt={cover.altText ?? `${hotel.name} in ${hotel.city}`} fill sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw" unoptimized /><span>View photos ↗</span></button> : <div className={styles.imageFallback}><span>Qafla-e-Samar (PVT) Ltd</span><strong>{hotel.city}</strong></div>}
                {hotel.featured ? <span className={styles.featureBadge}>Selected stay</span> : null}<span className={styles.starBadge}>{"★".repeat(hotel.stars)}<small>{hotel.stars}.0</small></span>{media.length > 1 ? <span className={styles.photoCount}>{media.length} photos</span> : null}
              </div>
              <div className={styles.cardBody}>
                <p className={styles.location}>{hotel.city}, {hotel.country}</p>
                <h3>{hotel.name}</h3>
                <p className={styles.description}>{hotel.description || hotel.address || "A considered stay for your journey."}</p>
                <div className={styles.cardFooter}><div className={styles.price}><span>Nightly rate from</span><strong>{hotel.currency} {Number(hotel.nightlyPrice).toLocaleString()}</strong></div><Link href="/contact" className={styles.requestLink}>Request this stay <span aria-hidden="true">-&gt;</span></Link></div>
              </div>
            </article>
          );
        })}</div> : <div className={styles.emptyState}><p className={styles.eyebrow}>No matching stays</p><h3>Try adjusting your filters.</h3><button className={styles.secondaryAction} type="button" onClick={resetFilters}>Clear filters</button></div>}
      </div>
      <Drawer open={isFilterOpen} title="Filter hotel stays" onClose={() => setIsFilterOpen(false)}>{filters}<button className={styles.drawerApply} type="button" onClick={() => setIsFilterOpen(false)}>Show stays</button></Drawer>
      {gallery ? <div className={styles.lightboxBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setGallery(undefined); }}><section className={styles.lightbox} role="dialog" aria-modal="true" aria-label={`${gallery.name} photo gallery`}><div className={styles.lightboxHeader}><div><span>HOTEL GALLERY</span><strong>{gallery.name}</strong></div><button type="button" aria-label="Close gallery" onClick={() => setGallery(undefined)}>×</button></div><div className={styles.lightboxImage}><Image src={gallery.images[gallery.index].url} alt={gallery.images[gallery.index].alt} fill sizes="90vw" unoptimized />{gallery.images.length > 1 ? <><button type="button" aria-label="Previous photo" onClick={() => setGallery((current) => current ? { ...current, index: (current.index - 1 + current.images.length) % current.images.length } : current)}>→</button><button type="button" aria-label="Next photo" onClick={() => setGallery((current) => current ? { ...current, index: (current.index + 1) % current.images.length } : current)}>→</button></> : null}</div><div className={styles.lightboxFooter}>{gallery.index + 1} / {gallery.images.length}<span>Use arrow keys to browse · Esc to close</span></div></section></div> : null}
    </div>
  );
}
