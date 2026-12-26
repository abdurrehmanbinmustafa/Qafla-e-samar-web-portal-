"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TicketList } from "@/features/tickets/ticket-list";
import styles from "./flight-service-sections.module.css";

const sections = [
  {
    id: "one-way-groups",
    number: "01",
    title: "One Way Groups",
    description: "View the current one-way flight options and group fares.",
  },
  {
    id: "umrah-group",
    number: "02",
    title: "Umrah Group",
    description: "A dedicated space for upcoming Umrah group departures.",
  },
  {
    id: "umrah-packages",
    number: "03",
    title: "Umrah Packages",
    description: "A dedicated space for Umrah package options and details.",
  },
] as const;

type SectionId = (typeof sections)[number]["id"];
type Props = { audience: "customer" | "partner" };

export function FlightServiceSections({ audience }: Props) {
  const searchParams = useSearchParams();
  const requestedSection = searchParams.get("section");
  const activeSection: SectionId = requestedSection === "umrah-group" || requestedSection === "umrah-packages"
    ? requestedSection
    : "one-way-groups";
  const active = sections.find((section) => section.id === activeSection)!;
  const selectSection = (section: SectionId) => {
    const url = new URL(window.location.href);
    url.searchParams.set("section", section);
    window.history.pushState(null, "", url);
  };

  return (
    <div className={styles.workspace}>
      <div className={styles.tabs} role="tablist" aria-label="Flight and Umrah services">
        {sections.map((section) => (
          <button
            key={section.id}
            id={`${section.id}-tab`}
            className={activeSection === section.id ? `${styles.tab} ${styles.activeTab}` : styles.tab}
            type="button"
            role="tab"
            aria-selected={activeSection === section.id}
            aria-controls={`${section.id}-panel`}
            tabIndex={activeSection === section.id ? 0 : -1}
            onClick={() => selectSection(section.id)}
          >
            <span className={styles.tabNumber}>{section.number}</span>
            <span>{section.title}</span>
            <span className={styles.tabArrow} aria-hidden="true">↗</span>
          </button>
        ))}
      </div>

      <section
        className={styles.panel}
        id={`${active.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${active.id}-tab`}
        tabIndex={0}
      >
        <header className={styles.panelHeading}>
          <div>
            <p className={styles.eyebrow}>{audience === "partner" ? "Partner travel desk" : "Travel desk"} · {active.number}</p>
            <h2>{active.title}</h2>
            <p>{active.description}</p>
          </div>
          <span className={styles.panelBadge}>{audience === "partner" ? "PARTNER" : "CUSTOMER"}</span>
        </header>

        {activeSection === "one-way-groups" ? (
          <Suspense fallback={<div className={styles.loading}>Loading available flight options…</div>}>
            <TicketList category="ONE_WAY_GROUP" />
          </Suspense>
        ) : activeSection === "umrah-group" ? (
          <Suspense fallback={<div className={styles.loading}>Loading Umrah group flights…</div>}>
            <TicketList category="UMRAH_GROUP" />
          </Suspense>
        ) : (
          <Suspense fallback={<div className={styles.loading}>Loading Umrah package flights…</div>}>
            <TicketList category="UMRAH_PACKAGE" />
          </Suspense>
        )}
      </section>
    </div>
  );
}
