import Image from "next/image";
import Link from "next/link";
import { SocialLinks } from "@/components/layout/social-links";
import styles from "./about-page.module.css";

const missionServices = ["Flights", "Hotels", "Umrah", "Tours", "Visa consultancy"];

const aboutPrinciples = [
  {
    title: "Why Qafla-e-Samar (PVT) Ltd?",
    items: [
      { title: "Travel shaped around you", text: "We start with your destination, dates, and priorities, then help you review relevant options." },
      { title: "Practical coordination", text: "Flights, accommodation, documentation, and trip details come together in a clearer process." },
      { title: "Guidance you can use", text: "Our team explains the available choices and next steps, so you can make informed decisions." },
    ],
  },
  {
    title: "What Makes Us Different",
    items: [
      { title: "A broad travel offering", text: "From flights and hotels to Umrah, tours, and visa consultancy, we support journeys at every stage." },
      { title: "For people and organisations", text: "We work with individual travellers, corporate organisations, and government institutions." },
      { title: "Industry-aware ticketing", text: "Our IATA accreditation supports established ticketing processes and informed airline booking assistance." },
      { title: "Human support, thoughtfully applied", text: "Travel technology helps organise the details; our people bring context and personal care." },
    ],
  },
];

const aboutFaqs = [
  {
    question: "How do I book a trip with Qafla-e-Samar (PVT) Ltd?",
    answer: "Share your destination, dates, and travel needs through our contact page or service inquiry. Our team can help you review available options and explain the details before you confirm.",
  },
  {
    question: "Can I customize my travel itinerary?",
    answer: "Yes. Tell us your dates, destination, and preferences, and we can help shape an itinerary around the available flights, stays, and services that suit your plans.",
  },
  {
    question: "How can I reach you if plans change during my trip?",
    answer: "Call our helpline at +92 339 0971125 or contact us on WhatsApp. For immediate safety or medical emergencies, contact the local emergency services first.",
  },
  {
    question: "How does payment work for a booking?",
    answer: "Payment instructions and applicable terms are shared with your quote before confirmation. The exact process depends on the service and its provider.",
  },
  {
    question: "Are there any hidden fees or charges?",
    answer: "We aim to make the costs and inclusions clear before you decide. Taxes, provider charges, and any applicable change or cancellation fees depend on the service and its terms and will be explained where applicable.",
  },
  {
    question: "What if I need to cancel or change a booking?",
    answer: "Contact our team as soon as possible. Available changes, refunds, and fees depend on the airline, hotel, or other provider rules attached to your booking; we?셪l help explain the options before proceeding.",
  },
];

const travelBenefits = [
  {
    icon: "agent",
    title: "Personal Travel Guidance",
    description: "Get help comparing options and coordinating the details that matter for your journey.",
  },
  {
    icon: "value",
    title: "Clear Fare & Stay Options",
    description: "Review available flights, hotels, and packages with clear details before you decide.",
  },
  {
    icon: "route",
    title: "Itineraries Built Around You",
    description: "Shape a travel plan around your dates, priorities, and destination.",
  },
  {
    icon: "journey",
    title: "Connected Travel Planning",
    description: "Bring tickets, accommodation, tours, and visa support into one coordinated conversation.",
  },
  {
    icon: "clarity",
    title: "Straightforward Booking",
    description: "Get a clear quote and understand the next steps before you confirm your plans.",
  },
  {
    icon: "support",
    title: "Support Along the Way",
    description: "Reach our team for practical travel guidance through planning and booking.",
  },
] as const;

type TravelBenefitIcon = (typeof travelBenefits)[number]["icon"];

function TravelBenefitMark({ name }: { name: TravelBenefitIcon }) {
  const svgProps = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "agent":
      return <svg {...svgProps}><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1.3a5.5 5.5 0 0 1 11 0V20M16 8.5h4.5v5H18l-2 2v-2h-1" /></svg>;
    case "value":
      return <svg {...svgProps}><path d="M4 7.5h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4v-3Z" /><path d="M12 8.5v1m0 5v1m-2.2-4.5h4.4" /></svg>;
    case "route":
      return <svg {...svgProps}><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18h2a3 3 0 0 0 3-3v-3a3 3 0 0 1 3-3h1.5" /></svg>;
    case "journey":
      return <svg {...svgProps}><path d="m3 14 7-2 3-8a1.5 1.5 0 0 1 2.8 1.1l-2 6.1 5.2-1.5a2 2 0 0 1 1.1 3.8l-14 4.2L3 14Z" /><path d="m7 19-2 .6" /></svg>;
    case "clarity":
      return <svg {...svgProps}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m7 9 1.5 1.5L11 8m2 1h4m-10 5 1.5 1.5L11 13m2 1h4" /></svg>;
    case "support":
      return <svg {...svgProps}><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" /><path d="M8.5 12h.01m3.49 0h.01m3.49 0h.01" /></svg>;
  }
}

export default function AboutPage() {
  return (
    <main className={styles.aboutPage}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroImage}>
          <Image
            src="/hero-slider/fly-2.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className={styles.heroOverlay} />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Travel, thoughtfully managed</p>
          <h1 className={styles.heroTitle} id="about-title">
            About Qafla-e-Samar (PVT) Ltd <span>- Travel Technology with a Human Point of View</span>
          </h1>
          <p className={styles.heroDescription}>
            Professional travel management and workforce mobility solutions for organisations and travellers across Pakistan, backed by people who understand every journey matters.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.goldButton} href="#who-we-are">
              Discover our approach <span aria-hidden="true">-&gt;</span>
            </Link>
            <Link className={styles.heroTextLink} href="/contact">Talk to our team</Link>
          </div>
        </div>
      </section>

      <section className={styles.storySection} id="who-we-are" aria-labelledby="who-we-are-title">
        <div className={styles.storyCopy}>
          <p className={styles.sectionEyebrow}>Who we are</p>
          <h2 className={styles.sectionTitle} id="who-we-are-title">Travel is personal. Managing it should feel that way.</h2>
          <p>
            Based in Islamabad, Qafla-e-Samar (PVT) Ltd is a full-service travel management company serving corporate organisations, government institutions, and individual travellers. We bring planning, coordination, and practical support together under one roof.
          </p>
          <p>
            Our mission is to make every journey transparent, reliable, and hassle-free, from the first itinerary to the final return home.
          </p>
          <ul className={styles.serviceTags} aria-label="Travel services">
            {missionServices.map((service) => <li key={service}>{service}</li>)}
          </ul>
        </div>

        <div className={styles.imageGrid} aria-label="Travel and coordination imagery">
          <figure className={`${styles.imageFrame} ${styles.imagePrimary}`}>
            <Image src="/hero-slider/macca-1.jpg" alt="A view of the Kaaba in Makkah" fill sizes="(max-width: 760px) 90vw, 44vw" />
            <figcaption><span>Journeys with meaning</span><strong>Umrah, planned with care</strong></figcaption>
          </figure>
          <figure className={`${styles.imageFrame} ${styles.imageSecondary}`}>
            <Image src="/hero-slider/fly-1.jpg" alt="Air travel as part of a carefully coordinated itinerary" fill sizes="(max-width: 760px) 75vw, 30vw" />
            <figcaption><span>Travel management</span><strong>One team, every detail</strong></figcaption>
          </figure>
          <span className={styles.imageIndex} aria-hidden="true">01 / 02</span>
        </div>
      </section>

      <section className={styles.accreditation} aria-labelledby="iata-title">
        <div className={styles.accreditationInner}>
          <div className={styles.accreditationCopy}>
            <p className={styles.eyebrow}>A stronger standard of care</p>
            <h2 className={styles.accreditationTitle} id="iata-title">Why IATA Accreditation Matters</h2>
            <p>
              As an IATA-accredited agency, Qafla-e-Samar (PVT) Ltd works to recognised financial and operational standards for airline ticketing. This gives our clients confidence that their bookings are handled through established industry processes.
            </p>
            <p>
              When plans change or disruption occurs, direct ticketing capability gives our team a clearer route to review available options with airline partners and guide you through the next steps, subject to each carrier?셲 rules and ticket conditions.
            </p>
          </div>
          <div className={styles.accreditationSeal} aria-label="IATA-accredited ticketing agency">
            <span className={styles.sealOrbit} aria-hidden="true" />
            <span className={styles.sealLabel}>Industry standard</span>
            <span className={styles.sealLogoWrap}>
              <Image className={styles.sealLogo} src="/iata-logo.png" alt="IATA logo" width={400} height={320} />
            </span>
            <span className={styles.sealCaption}>Accredited ticketing agency</span>
          </div>
        </div>
      </section>

      <section className={styles.partnerSection} aria-labelledby="partner-title">
        <div className={styles.partnerCopy}>
          <p className={styles.sectionEyebrow}>Lets move forward together</p>
          <h2 className={styles.sectionTitle} id="partner-title">Better journeys are built on good partnerships.</h2>
          <p>
            We welcome travel agencies, independent agents, and corporate partners who value dependable service and clear communication. Register with Qafla-e-Samar (PVT) Ltd to work with our team as an official partner.
          </p>
          <Link className={styles.goldButton} href="/partner">
            Become a Partner <span aria-hidden="true">-&gt;</span>
          </Link>
        </div>
        <div className={styles.partnerVisual}>
          <Image src="/hero-slider/madina-2.jpg" alt="A destination view representing the journeys our partners help coordinate" fill sizes="(max-width: 760px) 90vw, 42vw" />
          <div className={styles.partnerVisualNote}>
            <span>Built on collaboration</span>
            <strong>Local knowledge. Wider possibilities.</strong>
          </div>
        </div>
      </section>

      <section className={styles.benefitsSection} aria-labelledby="benefits-title">
        <div className={styles.benefitsHeading}>
          <p className={styles.sectionEyebrow}>Thoughtful service, at every step</p>
          <h2 className={styles.benefitsTitle} id="benefits-title">Elevate Your Travel Experience</h2>
          <div className={styles.benefitsDivider} aria-hidden="true">
            <span />
            <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24"><path d="m3 13 8-2.5L14 4a1.5 1.5 0 0 1 2.8 1l-1.7 4.7 4.1-1.2a1.8 1.8 0 1 1 1 3.5l-12.7 3.8L3 13Z" /><path d="m6 17-2 .6" /></svg>
            <span />
          </div>
        </div>
        <div className={styles.benefitsGrid}>
          {travelBenefits.map((benefit) => (
            <article className={styles.benefitItem} key={benefit.title}>
              <span className={styles.benefitIcon}><TravelBenefitMark name={benefit.icon} /></span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.visionMissionSection} aria-labelledby="vision-mission-title">
        <div className={styles.visionMissionInner}>
          <header className={styles.visionMissionHeading}>
            <p className={styles.sectionEyebrow}>The principles behind every journey</p>
            <h2 className={styles.visionMissionTitle} id="vision-mission-title">Vision &amp; Mission Statement</h2>
            <p>We pair considered travel technology with the kind of human guidance that makes complex journeys easier to navigate.</p>
          </header>

          <div className={styles.statementGrid}>
            <article className={styles.visionPanel}>
              <span className={styles.statementIndex}>01 / OUR VISION</span>
              <h3>Our Vision</h3>
              <p>To be a trusted travel companion, making well-managed journeys easier to plan for people and organisations across Pakistan.</p>
            </article>
            <figure className={styles.statementImage}>
              <Image src="/hero-slider/macca-2.jpg" alt="A traveller planning a meaningful journey" fill sizes="(max-width: 760px) 90vw, 32vw" />
              <figcaption>Thoughtful planning. Journeys that matter.</figcaption>
            </figure>
            <article className={styles.missionPanel}>
              <span className={styles.statementIndex}>02 / OUR MISSION</span>
              <h3>Our Mission</h3>
              <p>To provide transparent, reliable, and hassle-free travel management across flights, hotels, Umrah, tours, and visa consultancy.</p>
            </article>
          </div>

          <div className={styles.principlesGrid}>
            {aboutPrinciples.map((principle) => (
              <article className={styles.principlePanel} key={principle.title}>
                <h3>{principle.title}</h3>
                <ol>
                  {principle.items.map((item, index) => (
                    <li key={item.title}>
                      <span className={styles.principleNumber}>{String(index + 1).padStart(2, "0")}</span>
                      <p><strong>{item.title}:</strong> {item.text}</p>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.faqSection} aria-labelledby="faq-title">
        <div className={styles.faqInner}>
          <header className={styles.faqHeading}>
            <p className={styles.faqEyebrow}>Good to know before you go</p>
            <h2 id="faq-title">Frequently Asked Questions (FAQs)</h2>
            <p>Answers to common questions about planning and managing your journey with Qafla-e-Samar (PVT) Ltd.</p>
          </header>

          <div className={styles.faqList}>
            {aboutFaqs.map((faq, index) => (
              <details className={styles.faqItem} key={faq.question}>
                <summary><span><span className={styles.faqNumber}>Q{index + 1}:</span> {faq.question}</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>

          <p className={styles.faqContact}>Need help with something else? <Link href="/contact">Contact our team <span aria-hidden="true">-&gt;</span></Link></p>
        </div>
      </section>

    </main>
  );
}
