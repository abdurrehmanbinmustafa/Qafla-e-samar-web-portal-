"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const siteHeroSlides = [
  "/hero-slider/fly-1.jpg",
  "/hero-slider/macca-1.jpg",
  "/hero-slider/madina-1.jpg",
  "/hero-slider/macca-2.jpg",
  "/hero-slider/fly-2.jpg",
  "/hero-slider/madina-2.jpg",
  "/hero-slider/madina-3.jpg",
];

type SitePageProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction?: string;
  children?: React.ReactNode;
};

function SiteHeroSlideshow({ eyebrow, title, description, primaryAction, secondaryAction }: Pick<SitePageProps, "eyebrow" | "title" | "description" | "primaryAction" | "secondaryAction">) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % siteHeroSlides.length);
    }, 5200);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="site-hero hero" aria-labelledby="site-page-title">
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-slideshow" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
          {siteHeroSlides.map((slide, index) => (
            <div key={`${slide}-${index}`} className="hero-slide" style={{ backgroundImage: `url(${slide})` }} />
          ))}
        </div>
        <div className="hero-overlay" />
        <div className="hero-dots" aria-label="Hero slide selection">
          {siteHeroSlides.map((slide, index) => (
            <button
              key={`${slide}-dot-${index}`}
              type="button"
              className={index === activeIndex ? "hero-dot active" : "hero-dot"}
              aria-label={`View slide ${index + 1}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      </div>

      <div className="hero-copy site-hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="site-page-title">{title}</h1>
        <p className="hero-text">{description}</p>
        <div className="hero-actions">
          <Button as="a" href="#content">{primaryAction}</Button>
          {secondaryAction ? <Button as="a" href="/support" variant="outline">{secondaryAction}</Button> : null}
        </div>
      </div>
    </section>
  );
}

export function SitePage({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  children,
}: SitePageProps) {
  return (
    <main>
      <section className="page-content" id="content">
        {children ?? (
          <Card>
            <p className="eyebrow">Coming together next</p>
            <h2>A clear starting point for this experience.</h2>
            <p>This page is ready for its feature workflow and mock service layer.</p>
          </Card>
        )}
      </section>
    </main>
  );
}
