"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { hotelService, type HotelRecord } from "@/services/hotel-service";
import { ticketService, type PublicTicketRecord } from "@/services/ticket-service";
import { umrahPackageService } from "@/services/umrah-service";
import type { UmrahPackage } from "@/types/umrah";

const heroSlides = [
  "/hero-slider/macca-1.jpg",
  "/hero-slider/fly-1.jpg",
  "/hero-slider/madina-1.jpg",
  "/hero-slider/macca-2.jpg",
  "/hero-slider/fly-2.jpg",
  "/hero-slider/madina-2.jpg",
  "/hero-slider/madina-3.jpg",
];

const serviceHighlights = [
  { number: "01", title: "Secure booking", detail: "Your details stay protected" },
  { number: "02", title: "Verified partners", detail: "Trusted travel providers" },
  { number: "03", title: "24/7 support", detail: "Help when you need it" },
  { number: "04", title: "Clear pricing", detail: "Package details up front" },
  { number: "05", title: "Easy booking", detail: "A simpler way to plan" },
];

const testimonials = [
  { city: "Lahore", quote: "The package options were easy to compare, and the team answered our questions clearly. Planning our trip felt much simpler." },
  { city: "Sialkot", quote: "Having flight and stay details together helped us understand our choices before deciding what suited our plans." },
  { city: "Jhelum", quote: "We had questions about the itinerary, and the support team made the next steps feel clear and manageable." },
  { city: "Lahore", quote: "The booking steps were straightforward, and it was helpful to have the important details in one place." },
  { city: "Sialkot", quote: "Comparing the available options gave us a clearer idea of what to ask before we made our travel plans." },
];
const testimonialsPerPage = 3;
const testimonialPages = Array.from(
  { length: Math.ceil(testimonials.length / testimonialsPerPage) },
  (_, index) => testimonials.slice(index * testimonialsPerPage, (index + 1) * testimonialsPerPage),
);

function PackageBrand() {
  return <div className="featured-umrah-card-brand"><Image src="/QS_Logo.jpeg" alt="" width={56} height={56} unoptimized /><span>Qafla-e-Samar (PVT) Ltd</span></div>;
}

export default function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTestimonialPage, setActiveTestimonialPage] = useState(0);
  const [packages, setPackages] = useState<UmrahPackage[]>([]);
  const [hotels, setHotels] = useState<HotelRecord[]>([]);
  const [flights, setFlights] = useState<PublicTicketRecord[]>([]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroSlides.length);
    }, 5200);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      setActiveTestimonialPage((current) => (current + 1) % testimonialPages.length);
    }, 7000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [packageResult, hotelResult, flightResult] = await Promise.all([
          umrahPackageService.list({ limit: 3, role: "CUSTOMER" }),
          hotelService.list().then((result) => result.data.slice(0, 3)),
          ticketService.list().then((result) => result.data.slice(0, 3)),
        ]);

        setPackages(packageResult);
        setHotels(hotelResult);
        setFlights(flightResult);
      } catch {
        setPackages([]);
        setHotels([]);
        setFlights([]);
      }
    };

    void loadHomeData();
  }, []);

  return (
    <main className="home-page">
      <div className="hero-stage">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-slideshow" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
              {heroSlides.map((slide, index) => (
                <div
                  key={`${slide}-${index}`}
                  className="hero-slide"
                  style={{ backgroundImage: `url(${slide})` }}
                />
              ))}
            </div>
            <div className="hero-overlay" />
            <div className="hero-dots" aria-label="Hero slide selection">
              {heroSlides.map((slide, index) => (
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

          <div className="hero-copy">
            <h1 id="hero-title">Elevating your Journey.</h1>
            <p className="hero-text">
              Your trusted global partner for all-inclusive Umrah packages, priority visa processing,
              and competitive flight ticketing. Experience seamless travel management from takeoff to return.
            </p>
            <div className="hero-actions">
              <Button as="a" href="/umrah">Explore Umrah Packages</Button>
              <Button as="a" variant="outline" href="/tickets">Book Tickets &amp; Visa</Button>
            </div>
          </div>
        </section>
      </div>

      <section className="home-services-panel" aria-labelledby="home-services-title">
        <header className="home-services-heading">
          <p className="eyebrow">Find the journey that suits you</p>
          <h2 id="home-services-title">Flights for Everyone</h2>
        </header>
        <nav className="home-service-shortcuts" aria-label="Explore travel services">
          <Link className="home-service-shortcut is-active" href="/tickets">
            <span className="home-service-shortcut-number">01</span>
            <span>One Way Groups</span>
            <span className="home-service-shortcut-arrow" aria-hidden="true">↗</span>
          </Link>
          <Link className="home-service-shortcut" href="/tickets?section=umrah-group">
            <span className="home-service-shortcut-number">02</span>
            <span>Umrah Group</span>
            <span className="home-service-shortcut-arrow" aria-hidden="true">↗</span>
          </Link>
          <Link className="home-service-shortcut" href="/umrah">
            <span className="home-service-shortcut-number">03</span>
            <span>Umrah Packages</span>
            <span className="home-service-shortcut-arrow" aria-hidden="true">↗</span>
          </Link>
        </nav>
        <div className="mt-5 flex justify-center">
          <Button as="a" href="/contact" className="min-w-40">Get in Touch</Button>
        </div>
      </section>

      <section className="journey-principles" aria-labelledby="journey-principles-title">
        <div className="journey-principles-grid">
          <article className="journey-principles-intro">
            <p className="eyebrow">The Qafla approach</p>
            <h2 id="journey-principles-title">Discover. Explore. Experience.</h2>
            <p>We bring the pieces of travel together with clarity, care, and useful support.</p>
            <a href="/about">Learn more <span aria-hidden="true">-&gt;</span></a>
          </article>

          <article className="journey-principle-card">
            <span className="journey-principle-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8" /><path d="M15 9.5c-.5-.7-1.2-1-2-1-1.4 0-2.5.8-2.5 2s.8 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-.9 0-1.7-.4-2.2-1M12 6.5v11" /></svg>
            </span>
            <span className="journey-principle-kicker">01 / Clear value</span>
            <h3>Value without guesswork</h3>
            <p>See the essentials side by side and compare available options before deciding which journey fits your plans.</p>
            <ul className="journey-principle-points">
              <li>Package pricing</li>
              <li>Trip duration and type</li>
              <li>Available journey details</li>
            </ul>
            <a className="journey-principle-action" href="/umrah">Compare packages <span aria-hidden="true">-&gt;</span></a>
          </article>

          <article className="journey-principle-card">
            <span className="journey-principle-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8" /><path d="m14.8 9.2-1.9 4.1-4.1 1.9 1.9-4.1 4.1-1.9Z" /><path d="M12 4v2M20 12h-2M12 20v-2M4 12h2" /></svg>
            </span>
            <span className="journey-principle-kicker">02 / Thoughtful planning</span>
            <h3>Guidance at every stage</h3>
            <p>Make sense of your options, review the journey details, and plan your next step with more confidence.</p>
            <ul className="journey-principle-points">
              <li>Explore available packages</li>
              <li>Review the details that matter</li>
              <li>Choose a clear next step</li>
            </ul>
            <a className="journey-principle-action" href="/umrah">Explore Umrah <span aria-hidden="true">-&gt;</span></a>
          </article>

          <article className="journey-principle-card">
            <span className="journey-principle-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1" /><rect x="3.5" y="12" width="4" height="6.5" rx="2" /><rect x="16.5" y="12" width="4" height="6.5" rx="2" /><path d="M18.5 18.5c-.6 1.2-1.8 2-3.5 2h-1.5" /></svg>
            </span>
            <span className="journey-principle-kicker">03 / Human support</span>
            <h3>Support that stays close</h3>
            <p>Questions are part of planning. Reach out for help with package details or the booking process.</p>
            <ul className="journey-principle-points">
              <li>Ask about package details</li>
              <li>Get help with booking steps</li>
              <li>Know where to go for support</li>
            </ul>
            <a className="journey-principle-action" href="/contact">Contact our team <span aria-hidden="true">-&gt;</span></a>
          </article>
        </div>
      </section>

      <section className="travel-proof" aria-labelledby="travel-proof-title">
        <div className="travel-proof-inner">
          <h2 className="sr-only" id="travel-proof-title">Travel services and support</h2>
          <div className="travel-proof-stats">
            <div className="travel-proof-stat">
              <strong>20+</strong>
              <span>Years of experience</span>
            </div>
            <div className="travel-proof-stat">
              <strong>FLIGHTS</strong>
              <span>Options to explore</span>
            </div>
            <div className="travel-proof-stat">
              <strong>EVERY</strong>
              <span>Airport in the world</span>
            </div>
          </div>
          <p>We ticket on every airline ??no carrier is off the table. As an IATA accredited agency we book and issue on all scheduled airlines, to any destination you need</p>
        </div>
      </section>

      <section className="featured-umrah-section" aria-labelledby="packages-title">
        <div className="featured-umrah-inner">
          <div className="featured-umrah-heading">
            <div>
              <p className="eyebrow">Journeys with meaning</p>
              <h2 id="packages-title">Umrah packages</h2>
              <p>Thoughtful stays, clear details, and support at every step of your journey.</p>
            </div>
            <Button as="a" className="featured-umrah-view-all" href="/umrah" variant="outline">View all packages <span aria-hidden="true">-&gt;</span></Button>
          </div>

          <div className={`featured-umrah-grid${packages.length === 0 ? " featured-umrah-grid-empty" : ""}`}>
            {packages.length === 0 ? (
              <Card className="featured-umrah-card featured-umrah-empty">
                <PackageBrand />
                <p className="package-meta">Your next journey</p>
                <h3>Explore Umrah packages</h3>
                <p>Sign in to view packages tailored to your account.</p>
                <a className="featured-umrah-card-action" href="/login">Sign in to continue <span aria-hidden="true">-&gt;</span></a>
              </Card>
            ) : packages.map((item) => (
              <Card key={item.id} className="featured-umrah-card">
                <PackageBrand />
                <div className="featured-umrah-meta"><span>{item.duration} days</span><span>{item.packageType}</span></div>
                <h3>{item.name}</h3>
                <p>{item.description || "Thoughtful travel arrangements for a peaceful journey."}</p>
                <strong>From {item.currency} {item.price.toLocaleString()}</strong>
                <a className="featured-umrah-card-action" href={`/umrah/${item.slug}`}>View package <span aria-hidden="true">-&gt;</span></a>
              </Card>
            ))}

            <a className="featured-umrah-hajj" href="/hajj">
              <span className="featured-umrah-mark" aria-hidden="true">↗</span>
              <span className="featured-umrah-hajj-label">More sacred journeys</span>
              <strong>Hajj &amp; Umrah</strong>
              <span className="featured-umrah-hajj-link">Explore journeys <span aria-hidden="true">-&gt;</span></span>
            </a>
          </div>

          <div className="featured-umrah-highlights" aria-label="Qafla service highlights">
            {serviceHighlights.map((item) => (
              <div className="featured-umrah-highlight" key={item.number}>
                <span>{item.number}</span>
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="packages-section travel-showcase-section" aria-labelledby="hotels-title">
        <div className="travel-showcase-inner">
          <div className="travel-showcase-heading">
            <p className="eyebrow">Hotels</p>
            <h2 id="hotels-title">A stay that feels like part of the journey.</h2>
            <p>Discover comfortable places to pause, selected for the way you travel.</p>
          </div>
          <div className="package-grid travel-card-grid">
            {hotels.length === 0 ? (
              <Card className="package-card"><div className="package-body"><h3>Sign in to view live hotels</h3><p>Hotel inventory appears once your session is active.</p></div></Card>
            ) : hotels.map((hotel) => {
              const gallery = (hotel.media ?? []).filter((media) => media.url);
              const cover = gallery.find((media) => media.isCover) ?? gallery[0];
              return (
                <Card key={hotel.id} className="package-card">
                  <div
                    className={`package-image hotel-cover${cover ? "" : " hotel-cover-placeholder"}`}
                    style={cover ? { backgroundImage: `linear-gradient(180deg, rgba(33, 21, 43, 0.04), rgba(33, 21, 43, 0.56)), url(${cover.url})` } : undefined}
                    role="img"
                    aria-label={hotel.name}
                  >
                    {cover ? (
                      <span className="hotel-cover-chip">{hotel.featured ? "Featured stay" : "Hotel stay"}</span>
                    ) : (
                      <div className="hotel-cover-placeholder-art" aria-hidden="true">
                        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M8 40h32M12 40V17l12-8 12 8v23M18 40V27h12v13M17 20h.01M24 20h.01M31 20h.01" />
                        </svg>
                        <span>Stay close to your journey</span>
                        <strong>{hotel.city}</strong>
                      </div>
                    )}
                  </div>
                  <div className="package-body hotel-card-body">
                    <div className="package-meta hotel-card-meta"><span>{hotel.city}, {hotel.country}</span><span className="hotel-card-stars" aria-label={`${hotel.stars} star rating`}>{"★".repeat(hotel.stars)}</span></div>
                    <h3>{hotel.name}</h3>
                    <p>{hotel.description ?? "Comfortable stays selected for your journey."}</p>
                    {gallery.some((media) => media.id !== cover?.id) ? <div className="hotel-mini-gallery">{gallery.filter((media) => media.id !== cover?.id).slice(0, 3).map((media, index) => <div key={`${hotel.id}-${media.url}-${index}`} className="hotel-mini-gallery-item" style={{ backgroundImage: `url(${media.url})` }} role="img" aria-label={`${hotel.name} gallery ${index + 1}`} />)}</div> : null}
                    <strong>From {hotel.currency} {Number(hotel.nightlyPrice).toLocaleString()} / night</strong>
                    <a className="hotel-card-action" href="/hotels">Explore hotel <span aria-hidden="true">-&gt;</span></a>
                  </div>
                </Card>
              );
            })}
          </div>
          <div className="travel-showcase-footer">
            <Button as="a" href="/hotels">Explore all stays <span aria-hidden="true">-&gt;</span></Button>
          </div>
        </div>
      </section>

      <section className="packages-section travel-showcase-section flight-showcase-section" aria-labelledby="flights-title">
        <div className="travel-showcase-inner">
          <div className="travel-showcase-heading">
            <p className="eyebrow">Flights</p>
            <h2 id="flights-title">Find a route that takes you further.</h2>
            <p>Compare available flights with the details you need to plan your next journey.</p>
          </div>
          <div className="package-grid travel-card-grid">
            {flights.length === 0 ? (
              <Card className="package-card"><div className="package-body"><h3>Sign in to view live flights</h3><p>Airfare options appear after a valid customer session is restored.</p></div></Card>
            ) : flights.map((flight) => (
              <Card key={flight.id} className="package-card">
                <div className="package-image flight-cover" style={{ backgroundImage: "linear-gradient(180deg, rgba(33, 21, 43, 0.04), rgba(33, 21, 43, 0.5)), url('/hero-slider/fly-1.jpg')" }} role="img" aria-label={`${flight.fromCity} to ${flight.toCity}`}>
                  <span className="flight-cover-chip">Flight option</span>
                </div>
                <div className="package-body flight-card-body">
                  <div className="package-meta flight-card-meta"><span>{flight.fromCity}</span><span aria-hidden="true">↗</span><span>{flight.toCity}</span></div>
                  <h3>{flight.flightName}</h3>
                  <p>{flight.travelDate} · {flight.flightNumber}</p>
                  <strong>From {flight.currency} {Number(flight.b2cPrice).toLocaleString()}</strong>
                  <a className="flight-card-action" href="/tickets">Explore flight <span aria-hidden="true">-&gt;</span></a>
                </div>
              </Card>
            ))}
          </div>
          <div className="travel-showcase-footer">
            <Button as="a" href="/tickets">Explore all flights <span aria-hidden="true">-&gt;</span></Button>
          </div>
        </div>
      </section>

      <section className="trust-band" aria-labelledby="trust-title">
        <div className="trust-band-inner">
          <div className="trust-intro">
            <p className="eyebrow">Why Qafla-e-Samar (PVT) Ltd?</p>
            <h2 id="trust-title">Travel with confidence.</h2>
            <p>Thoughtful planning, clear choices, and real support for every journey that matters.</p>
          </div>
          <div className="trust-points">
            <div><strong>01</strong><p><b>Easy booking</b><span>Simple, focused flows.</span></p></div>
            <div><strong>02</strong><p><b>Competitive fares</b><span>Value worth comparing.</span></p></div>
            <div><strong>03</strong><p><b>Travel support</b><span>Help when it matters.</span></p></div>
            <div><strong>04</strong><p><b>Umrah expertise</b><span>Respectful guidance.</span></p></div>
          </div>
        </div>
      </section>

      <section className="why-choose-section" aria-labelledby="why-choose-title">
        <div className="why-choose-inner">
          <div className="why-choose-visual" aria-label="Travel scenes from Qafla-e-Samar (PVT) Ltd journeys">
            <div className="why-choose-main-photo" role="img" aria-label="The Kaaba in Makkah" />
            <div className="why-choose-inset-photo" role="img" aria-label="A plane travelling above the clouds" />
            <div className="why-choose-years"><strong>20+</strong><span>Years of<br />experience</span></div>
          </div>

          <div className="why-choose-copy">
            <p className="eyebrow">Why choose Qafla-e-Samar (PVT) Ltd?</p>
            <h2 id="why-choose-title">A great journey starts with the right support.</h2>
            <p className="why-choose-intro">Travel planning feels easier when choices are clear and someone is ready to help.</p>
            <div className="why-choose-list">
              <article className="why-choose-item">
                <span className="why-choose-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5 19 6v5.3c0 4.4-2.8 7.5-7 9.2-4.2-1.7-7-4.8-7-9.2V6l7-2.5Z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <div><h3>Care at every step</h3><p>Get practical help with questions and booking details as you plan.</p></div>
              </article>
              <article className="why-choose-item">
                <span className="why-choose-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5 14 14l-5.5 1.5L10 10l5.5-1.5Z" /><path d="m10 10 4 4" /></svg>
                </span>
                <div><h3>Clear choices and pricing</h3><p>Review available options and package details before you decide.</p></div>
              </article>
              <article className="why-choose-item">
                <span className="why-choose-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="12" width="4" height="6" rx="2" /><rect x="17" y="12" width="4" height="6" rx="2" /><path d="M18 19c-.8 1.2-2 2-4 2h-2" /></svg>
                </span>
                <div><h3>People ready to help</h3><p>Our team can guide you through the next step in your travel plans.</p></div>
              </article>
            </div>
          </div>
        </div>
        <div className="why-choose-cta mt-8 flex w-full justify-center">
          <Button as="a" className="min-w-48" href="/contact">Get in touch <span aria-hidden="true">-&gt;</span></Button>
        </div>
      </section>

      <section className="reviews-section" aria-labelledby="reviews-title">
        <div className="reviews-inner">
          <header className="reviews-heading">
            <p className="eyebrow">Traveler stories</p>
            <h2 id="reviews-title">Journeys made better, together.</h2>
            <p>Reflections from travelers planning trips with Qafla-e-Samar (PVT) Ltd.</p>
          </header>
          <div className="reviews-viewport" aria-live="polite" aria-atomic="false">
            <div className="reviews-track" style={{ transform: `translateX(-${activeTestimonialPage * 100}%)` }}>
              {testimonialPages.map((page, pageIndex) => (
                <div className="reviews-page" aria-hidden={pageIndex !== activeTestimonialPage} key={`review-page-${pageIndex}`}>
                  {page.map((testimonial, reviewIndex) => (
                    <article className="review-card" key={`${testimonial.city}-${pageIndex}-${reviewIndex}`}>
                      <div className="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
                      <blockquote>&quot;{testimonial.quote}&quot;</blockquote>
                      <div className="review-author">
                        <span aria-hidden="true">{testimonial.city.charAt(0)}</span>
                        <div><strong>Traveler</strong><small>{testimonial.city}</small></div>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="review-controls">
            <button type="button" className="testimonial-arrow" aria-label="Previous reviews" onClick={() => setActiveTestimonialPage((current) => (current - 1 + testimonialPages.length) % testimonialPages.length)}>→</button>
            <div className="testimonial-dots" aria-label="Choose a reviews page">
              {testimonialPages.map((page, index) => (
                <button
                  type="button"
                  className={index === activeTestimonialPage ? "testimonial-dot active" : "testimonial-dot"}
                  aria-label={`Show reviews ${index * testimonialsPerPage + 1} to ${index * testimonialsPerPage + page.length}`}
                  aria-current={index === activeTestimonialPage ? "true" : undefined}
                  key={`reviews-dot-${index}`}
                  onClick={() => setActiveTestimonialPage(index)}
                />
              ))}
            </div>
            <button type="button" className="testimonial-arrow" aria-label="Next reviews" onClick={() => setActiveTestimonialPage((current) => (current + 1) % testimonialPages.length)}>→</button>
          </div>
        </div>
      </section>

      <section className="newsletter-band" aria-labelledby="newsletter-title">
        <div><p className="eyebrow">Stay in the loop</p><h2 id="newsletter-title">A little travel clarity, occasionally.</h2></div>
        <form className="newsletter-form"><label><span className="sr-only">Email address</span><input type="email" placeholder="Your email address" /></label><Button type="submit">Join the list</Button></form>
      </section>
    </main>
  );
}
