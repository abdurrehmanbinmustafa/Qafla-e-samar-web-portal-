"use client";

import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Drawer } from "@/components/ui/drawer";
import { useAuth } from "@/features/auth/auth-context";
import { umrahPackageService } from "@/services/umrah-service";
import type { UmrahPackage } from "@/types/umrah";
import styles from "./umrah-package-browser.module.css";

type DurationFilter = "ALL" | "SHORT" | "LONG";
type PackageTypeFilter = "ALL" | UmrahPackage["packageType"];
type SortFilter = "featured" | "price" | "duration";
type LightboxState = { name: string; images: string[]; index: number };

const formatDate = (date: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(date));

export function UmrahPackageBrowser() {
  const [packages, setPackages] = useState<UmrahPackage[]>([]);
  const [type, setType] = useState<PackageTypeFilter>("UMRAH");
  const [duration, setDuration] = useState<DurationFilter>("ALL");
  const [sort, setSort] = useState<SortFilter>("featured");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPackages, setTotalPackages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [lightbox, setLightbox] = useState<LightboxState>();
  const { user, loading: authLoading, setUser } = useAuth();

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    umrahPackageService.listPage({ page, limit: 12, ...(type === "ALL" ? {} : { type }), role: user.role === "PARTNER" ? "PARTNER" : "CUSTOMER" })
      .then((result) => {
        if (cancelled) return;
        setPackages(result.data);
        setTotalPages(result.pagination.totalPages);
        setTotalPackages(result.pagination.total);
        setError(undefined);
      })
      .catch((reason) => {
        if (cancelled) return;
        if (reason instanceof Error && "status" in reason && reason.status === 401) {
          setUser(undefined);
          return;
        }
        setError("We could not load the latest packages. Please try again.");
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [authLoading, user, page, type, setUser]);

  useEffect(() => {
    if (!lightbox) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(undefined);
      if (event.key === "ArrowRight") setLightbox((current) => current ? { ...current, index: (current.index + 1) % current.images.length } : current);
      if (event.key === "ArrowLeft") setLightbox((current) => current ? { ...current, index: (current.index - 1 + current.images.length) % current.images.length } : current);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", handleKeyDown); };
  }, [lightbox]);

  const clearFilters = () => {
    const requiresReload = type !== "UMRAH" || page !== 1;
    setType("UMRAH");
    setDuration("ALL");
    setSort("featured");
    setPage(1);
    if (requiresReload) setIsLoading(true);
  };

  const changeType = (value: PackageTypeFilter) => {
    if (value === type) return;
    setType(value);
    setPage(1);
    setIsLoading(true);
  };

  const changePage = (value: number) => {
    setPage(value);
    setIsLoading(true);
  };

  const openLightbox = (item: UmrahPackage) => {
    const cover = item.media.find((media) => media.type === "IMAGE" && media.isCover)?.url ?? item.gallery[0] ?? item.image;
    const images = [...new Set([cover, ...item.gallery].filter((image): image is string => Boolean(image)))];
    if (images.length) setLightbox({ name: item.name, images, index: 0 });
  };

  const setLightboxIndex = (event: MouseEvent<HTMLButtonElement>, direction: number) => {
    event.stopPropagation();
    setLightbox((current) => current ? { ...current, index: (current.index + direction + current.images.length) % current.images.length } : current);
  };

  const filters = (
    <div className={styles.filterControls}>
      <label className={styles.filterField}><span>Package type</span><select value={type} onChange={(event) => changeType(event.target.value as PackageTypeFilter)}><option value="ALL">All package types</option><option value="UMRAH">Umrah</option><option value="HOLIDAY">Holiday</option><option value="TOUR">Tour</option></select></label>
      <label className={styles.filterField}><span>Duration</span><select value={duration} onChange={(event) => setDuration(event.target.value as DurationFilter)}><option value="ALL">Any duration</option><option value="SHORT">10 days or less</option><option value="LONG">More than 10 days</option></select></label>
      <label className={styles.filterField}><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value as SortFilter)}><option value="featured">Featured first</option><option value="price">Lowest adult price</option><option value="duration">Shortest duration</option></select></label>
      <button className={styles.clearButton} type="button" onClick={clearFilters}>Clear filters <span aria-hidden="true">×</span></button>
    </div>
  );

  if (authLoading) return <div className={styles.loadingState}><span className={styles.loadingMark} />Loading your package collection…</div>;
  if (!user) return <div className={styles.accessState}><p className={styles.sectionEyebrow}>Your journey awaits</p><h3>Sign in to view live packages</h3><p>Your Umrah catalog is available once your account session is active.</p><div><Link className={styles.primaryLink} href="/login">Sign in</Link><Link className={styles.secondaryLink} href="/register">Create account</Link></div></div>;
  if (isLoading && packages.length === 0) return <div className={styles.loadingState}><span className={styles.loadingMark} />Loading active packages and backend pricing…</div>;

  const visiblePackages = packages
    .filter((item) => duration === "ALL" || (duration === "SHORT" ? item.duration <= 10 : item.duration > 10))
    .sort((first, second) => sort === "price" ? first.price - second.price : sort === "duration" ? first.duration - second.duration : Number(second.featured) - Number(first.featured));
  const activeFilters = Number(type !== "UMRAH") + Number(duration !== "ALL") + Number(sort !== "featured");

  return (
    <div className={styles.workspace}>
      <div className={styles.resultsBar}><p><strong>{totalPackages}</strong> package{totalPackages === 1 ? "" : "s"} in the catalog</p><button className={styles.mobileFilterButton} type="button" onClick={() => setIsFilterOpen(true)}>Filter packages{activeFilters ? <span>{activeFilters}</span> : null}</button></div>
      <div className={styles.contentLayout}>
        <aside className={styles.sidebar} aria-label="Filter packages"><div className={styles.sidebarHeading}><span className={styles.filterGlyph} aria-hidden="true">≡</span><h2>Filter packages</h2></div>{filters}</aside>
        <section className={styles.results} aria-label="Available travel packages" aria-busy={isLoading}>
          {error ? <div className={styles.errorState} role="alert"><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></div> : null}
          {isLoading && packages.length > 0 ? <div className={styles.refreshing}>Updating packages…</div> : null}
          {!isLoading && visiblePackages.length === 0 ? <div className={styles.emptyState}><p className={styles.sectionEyebrow}>No matching packages</p><h3>Try a different set of filters.</h3><p>Adjust the duration or package type to explore more options.</p><button type="button" className={styles.secondaryLink} onClick={clearFilters}>Clear filters</button></div> : (
            <div className={styles.packageTableWrap}>
              <table className={styles.packageTable}>
                <thead><tr><th>Package</th><th>Stay</th><th>Travel dates</th><th>Adult / seat</th><th>Child / seat</th><th>Infant / seat</th><th>Booking</th></tr></thead>
                <tbody>{visiblePackages.map((item) => {
                  const cover = item.media.find((media) => media.type === "IMAGE" && media.isCover)?.url ?? item.gallery[0] ?? item.image;
                  return <tr key={item.id}>
                    <td><div className={styles.packageIdentity}>{cover ? <button className={styles.packageThumbnail} type="button" onClick={() => openLightbox(item)} aria-label={`View ${item.name} photos`}><Image src={cover} alt="" fill sizes="72px" unoptimized /></button> : <div className={styles.packageThumbnailFallback} aria-hidden="true">QS</div>}<div><Link className={styles.packageName} href={`/umrah/${item.slug}`}>{item.name}</Link><span>{item.destination} · {item.duration} nights</span>{item.featured ? <small>Featured</small> : null}</div></div></td>
                    <td><div className={styles.stayInfo}><span>Makkah <strong>{item.daysInMakkah ?? "On request"}{item.daysInMakkah !== null ? " days" : ""}</strong><small>{item.makkahHotel || "Hotel on request"}</small></span><span>Madinah <strong>{item.daysInMadinah ?? "On request"}{item.daysInMadinah !== null ? " days" : ""}</strong><small>{item.madinahHotel || "Hotel on request"}</small></span></div></td>
                    <td>{item.startDate && item.endDate ? <span className={styles.travelDates}>{formatDate(item.startDate)}<br />to {formatDate(item.endDate)}</span> : "Dates on request"}</td>
                    <td><strong className={styles.packageRate}>{item.currency} {item.price.toLocaleString()}</strong></td>
                    <td><strong className={styles.packageRate}>{item.currency} {item.childPrice.toLocaleString()}</strong></td>
                    <td><strong className={styles.packageRate}>{item.currency} {item.infantPrice.toLocaleString()}</strong></td>
                    <td><Link className={styles.detailsLink} href={`/umrah/${item.slug}`}>Details</Link><Link className={styles.bookLink} href={`/umrah/${item.slug}/book`}>Book now</Link></td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          )}
          {totalPages > 1 ? <nav className={styles.pagination} aria-label="Package pages"><button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => changePage(page + 1)}>Next</button></nav> : null}
        </section>
      </div>
      <Drawer open={isFilterOpen} title="Filter packages" onClose={() => setIsFilterOpen(false)}>{filters}<button className={styles.drawerApply} type="button" onClick={() => setIsFilterOpen(false)}>Show packages</button></Drawer>
      {lightbox ? <div className={styles.lightboxBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLightbox(undefined); }}><section className={styles.lightbox} role="dialog" aria-modal="true" aria-label={`${lightbox.name} image gallery`}><div className={styles.lightboxHeader}><div><span>PACKAGE GALLERY</span><strong>{lightbox.name}</strong></div><button type="button" onClick={() => setLightbox(undefined)} aria-label="Close image gallery">×</button></div><div className={styles.lightboxImageFrame}><Image src={lightbox.images[lightbox.index]} alt={`${lightbox.name}, image ${lightbox.index + 1} of ${lightbox.images.length}`} width={1600} height={1200} unoptimized />{lightbox.images.length > 1 ? <><button className={`${styles.galleryNav} ${styles.galleryPrevious}`} type="button" aria-label="Previous image" onClick={(event) => setLightboxIndex(event, -1)}>‹</button><button className={`${styles.galleryNav} ${styles.galleryNext}`} type="button" aria-label="Next image" onClick={(event) => setLightboxIndex(event, 1)}>›</button></> : null}</div><div className={styles.lightboxFooter}><span>{lightbox.index + 1} / {lightbox.images.length}</span><span>Use arrow keys to browse · Esc to close</span></div></section></div> : null}
    </div>
  );
}