"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./support-center.module.css";

type Topic = "Flights" | "Umrah" | "Documents" | "Payments" | "Accounts" | "Changes";
type IconName = "plane" | "kaaba" | "passport" | "payment" | "account" | "change" | "search" | "phone" | "arrow" | "book" | "shield";

const categories: Array<{ name: Topic; title: string; description: string; icon: IconName }> = [
  { name: "Flights", title: "Flight bookings", description: "Fares, booking requests, ticket details, and airline changes.", icon: "plane" },
  { name: "Umrah", title: "Umrah packages", description: "Package inclusions, hotel details, dates, and travel guidance.", icon: "kaaba" },
  { name: "Documents", title: "Visa consultancy", description: "Document checklists and guidance for your travel purpose.", icon: "passport" },
  { name: "Payments", title: "Payment & refunds", description: "Quotes, payment instructions, refunds, and provider terms.", icon: "payment" },
  { name: "Accounts", title: "Account & partners", description: "Sign-in help, profile access, and partner applications.", icon: "account" },
  { name: "Changes", title: "Changes & cancellations", description: "What to do if your plans need to change.", icon: "change" },
];

const faqs: Array<{ id: string; category: Topic; question: string; answer: string }> = [
  { id: "faq-flight-booking", category: "Flights", question: "How do I request a flight booking?", answer: "Browse available fares, choose an option, and select Book. Add your traveler and contact details, review the request, then submit it. Your booking remains pending until our team confirms availability and the applicable fare." },
  { id: "faq-ticket-issuance", category: "Flights", question: "Does IATA accreditation guarantee a ticket or a refund?", answer: "IATA accreditation reflects recognised ticketing standards and access to established airline processes. It does not guarantee a fare, seat, refund, or waiver. Final ticketing and any changes remain subject to airline availability and the fare rules attached to your booking." },
  { id: "faq-umrah-package", category: "Umrah", question: "What information is included with an Umrah package?", answer: "Package pages show details supplied for that offer, such as travel duration, Makkah and Madinah days, destination, dates, and adult pricing. Review the package details and ask our team to confirm any inclusions that are not listed before booking." },
  { id: "faq-umrah-request", category: "Umrah", question: "How do I book an Umrah package?", answer: "Open a package, choose Book, and submit your traveler information and preferred date. The team reviews availability and the request. Submitting a request is not an online payment or a confirmed booking." },
  { id: "faq-documents", category: "Documents", question: "Which travel documents should I prepare?", answer: "Requirements depend on your destination, nationality, visa type, and airline. Keep a valid passport and any required visa or supporting documents ready. For Umrah or visa consultancy, contact our team for guidance specific to your itinerary; final requirements are set by the relevant authorities." },
  { id: "faq-visa", category: "Documents", question: "Can Qafla-e-Samar (PVT) Ltd help with visa applications?", answer: "Our team offers visa consultancy and document guidance. Services and requirements vary by destination and applicant profile, and the relevant embassy or authority makes the final decision on every application." },
  { id: "faq-payment", category: "Payments", question: "How do payments work for a booking?", answer: "The team shares the current quote, payment instructions, and applicable terms before confirmation. The online request form does not collect payment. Only use payment details shared through Qafla-e-Samar (PVT) Ltd?’s official communication channels." },
  { id: "faq-refunds", category: "Payments", question: "How are refunds and cancellation fees determined?", answer: "Refund eligibility and fees depend on the airline, hotel, or service provider rules attached to your booking. Contact us before making changes; we?’ll review the available terms and explain any known charges before proceeding." },
  { id: "faq-change-cancel", category: "Changes", question: "How do I change or cancel a ticket?", answer: "Contact our support team as soon as possible with your booking reference and requested change. We?’ll check the airline?’s fare rules, availability, and any applicable difference or fee. A change is only confirmed after the provider processes it." },
  { id: "faq-hotel-change", category: "Changes", question: "Can I change a hotel reservation?", answer: "Please contact us with your reservation details. Changes and cancellations depend on the property?’s booking conditions, room availability, and timing. We?’ll share the available options before submitting a request." },
  { id: "faq-account", category: "Accounts", question: "I can?’t sign in. What should I do?", answer: "Check that you are using the email address linked to your account. If you still cannot sign in, use the forgot-password link where available or contact support with the email on your account. Never send your password in a support message." },
  { id: "faq-partner", category: "Accounts", question: "How do I apply for a partner account?", answer: "Submit a partner request with your business details through the Become a Partner page. Our team reviews each request; partner access is available after approval." },
];

const guides: Array<{ category: string; title: string; description: string; href: string; icon: IconName; readTime: string }> = [
  { category: "FLIGHT PLANNING", title: "Before you submit a flight request", description: "Have your route, preferred dates, traveler names, and contact details ready for a smoother review.", href: "/tickets", icon: "plane", readTime: "2 MIN READ" },
  { category: "UMRAH", title: "Reviewing an Umrah package", description: "Compare duration, Makkah and Madinah nights, dates, and the details listed for each package.", href: "/umrah", icon: "kaaba", readTime: "3 MIN READ" },
  { category: "TRAVEL DOCUMENTS", title: "A practical document checklist", description: "Start with a valid passport, then confirm visa and supporting-document requirements for your route.", href: "#faq-documents", icon: "passport", readTime: "4 MIN READ" },
  { category: "BOOKING CARE", title: "When plans need to change", description: "Keep your booking reference close and contact the team before changing or cancelling a service.", href: "#faq-change-cancel", icon: "change", readTime: "2 MIN READ" },
];

function SupportIcon({ name }: { name: IconName }) {
  const props = { "aria-hidden": true as const, fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.7, viewBox: "0 0 24 24" };
  switch (name) {
    case "plane": return <svg {...props}><path d="m3 13 8-2.5L14 4a1.5 1.5 0 0 1 2.8 1l-1.7 4.7 4.1-1.2a1.8 1.8 0 1 1 1 3.5l-12.7 3.8L3 13Z" /><path d="m6 17-2 .6" /></svg>;
    case "kaaba": return <svg {...props}><path d="m4 8 8-4 8 4v11H4V8Z" /><path d="m4 8 8 4 8-4M12 12v7M8 10v2m8-2v2" /></svg>;
    case "passport": return <svg {...props}><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M8.5 17h7M12 7v6m-2.5-3h5" /></svg>;
    case "payment": return <svg {...props}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18m-14 5h4" /></svg>;
    case "account": return <svg {...props}><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1a5.5 5.5 0 0 1 11 0v1m3-13h4v5h-4l-2 2v-2h-1" /></svg>;
    case "change": return <svg {...props}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6.5L20 12m-16 0 2 5.5A7 7 0 0 0 18.5 15" /></svg>;
    case "search": return <svg {...props}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
    case "phone": return <svg {...props}><path d="M20 16.5v3a1.5 1.5 0 0 1-1.7 1.5 18.8 18.8 0 0 1-8.2-2.9 18.4 18.4 0 0 1-5.7-5.7 18.8 18.8 0 0 1-2.9-8.2A1.5 1.5 0 0 1 3 2.5h3a1.5 1.5 0 0 1 1.5 1.3c.1.8.3 1.6.6 2.4a1.5 1.5 0 0 1-.3 1.6L6.5 9.1a15 15 0 0 0 5.4 5.4l1.3-1.3a1.5 1.5 0 0 1 1.6-.3c.8.3 1.6.5 2.4.6a1.5 1.5 0 0 1 1.5 1.5Z" /></svg>;
    case "arrow": return <svg {...props}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
    case "book": return <svg {...props}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5ZM4 17a2.5 2.5 0 0 1 2.5-2.5H20" /></svg>;
    case "shield": return <svg {...props}><path d="M12 3 20 6v5c0 5-3.5 8.2-8 10-4.5-1.8-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></svg>;
  }
}

export function SupportCenter() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Topic | "ALL">("ALL");
  const normalizedSearch = search.trim().toLowerCase();
  const visibleFaqs = useMemo(() => faqs.filter((faq) => (activeCategory === "ALL" || faq.category === activeCategory) && (!normalizedSearch || `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(normalizedSearch))), [activeCategory, normalizedSearch]);
  const chooseCategory = (category: Topic) => { setActiveCategory(category); document.getElementById("help-questions")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="support-title">
        <div className={styles.heroImage}><Image src="/hero-slider/madina-3.jpg" alt="A view across Madinah" fill priority sizes="100vw" /></div><div className={styles.heroOverlay} />
        <div className={styles.heroInner}><p className={styles.heroEyebrow}>Qafla-e-Samar (PVT) Ltd support</p><h1 id="support-title">A real person when the details matter.</h1><p>Find answers, ask about a journey, or get help with a booking and its next step.</p><div className={styles.heroActions}><Link className={styles.goldButton} href="/contact">Contact support <SupportIcon name="arrow" /></Link><Link className={styles.outlineButton} href="#help-questions">Read FAQs</Link></div></div>
        <div className={styles.heroFootnote}>HERE FOR THE DETAILS THAT MAKE A JOURNEY YOURS</div>
      </section>

      <section className={styles.categorySection} aria-labelledby="quick-help-title">
        <div className={styles.sectionHeader}><div><p className={styles.sectionEyebrow}>Where should we start?</p><h2 id="quick-help-title">Quick help, right where you need it.</h2></div><p>Choose a topic to see the most relevant answers.</p></div>
        <div className={styles.categoryGrid}>{categories.map((category, index) => <button className={styles.categoryCard} type="button" key={category.name} onClick={() => chooseCategory(category.name)}><span className={styles.categoryIcon}><SupportIcon name={category.icon} /></span><span className={styles.categoryIndex}>0{index + 1}</span><strong>{category.title}</strong><span className={styles.categoryDescription}>{category.description}</span><span className={styles.cardArrow} aria-hidden="true">-&gt;</span></button>)}</div>
      </section>

      <section className={styles.searchSection} aria-label="Search support answers">
        <div className={styles.searchIntro}><p className={styles.sectionEyebrow}>Search support</p><h2>What can we help you with?</h2></div>
        <label className={styles.searchBox}><SupportIcon name="search" /><span className={styles.srOnly}>Search questions and answers</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search our knowledge base or type a question..." /><button type="button" onClick={() => setSearch("")} disabled={!search} aria-label="Clear search">×</button></label>
        <div className={styles.topicChips} aria-label="Filter by topic"><button type="button" aria-pressed={activeCategory === "ALL"} onClick={() => setActiveCategory("ALL")}>All topics</button>{categories.map((category) => <button type="button" key={category.name} aria-pressed={activeCategory === category.name} onClick={() => setActiveCategory(category.name)}>{category.title}</button>)}</div>
      </section>

      <section className={styles.faqSection} id="help-questions" aria-labelledby="faq-title">
        <header className={styles.faqHeader}><div><p className={styles.sectionEyebrow}>Answers for the road ahead</p><h2 id="faq-title">Frequently asked questions</h2></div><span>{visibleFaqs.length} ANSWER{visibleFaqs.length === 1 ? "" : "S"}</span></header>
        {visibleFaqs.length ? <div className={styles.faqList}>{visibleFaqs.map((faq, index) => <details className={styles.faqItem} id={faq.id} key={faq.id}><summary><span className={styles.questionNumber}>Q{String(index + 1).padStart(2, "0")}</span><span className={styles.questionText}>{faq.question}</span><span className={styles.faqPlus} aria-hidden="true">+</span></summary><div className={styles.faqAnswer}><span className={styles.answerRule} /><p>{faq.answer}</p><span className={styles.answerCategory}>{faq.category}</span></div></details>)}</div> : <div className={styles.noResults}><SupportIcon name="search" /><h3>No answers found</h3><p>Try another phrase or choose a different topic.</p><button type="button" onClick={() => { setSearch(""); setActiveCategory("ALL"); }}>Reset search</button></div>}
      </section>

      <section className={styles.contactBand} aria-labelledby="contact-band-title"><div className={styles.contactBandImage}><Image src="/hero-slider/fly-1.jpg" alt="A plane in flight" fill sizes="100vw" /></div><div className={styles.contactBandOverlay} /><div className={styles.contactBandInner}><div className={styles.contactBandIcon}><SupportIcon name="phone" /></div><div className={styles.contactBandCopy}><p className={styles.heroEyebrow}>Need a hand with your journey?</p><h2 id="contact-band-title">Still need help? Our expert team is available 24/7.</h2><p>Talk through a booking, a travel detail, or the next step you?’re unsure about.</p></div><Link className={styles.goldButton} href="/contact">Get in touch / Send a Query <SupportIcon name="arrow" /></Link></div></section>

      <section className={styles.guidesSection} aria-labelledby="guides-title"><header className={styles.sectionHeader}><div><p className={styles.sectionEyebrow}>Useful before you go</p><h2 id="guides-title">Guides for a smoother journey.</h2></div><Link className={styles.allGuidesLink} href="/blog">Explore travel stories <span aria-hidden="true">-&gt;</span></Link></header><div className={styles.guideGrid}>{guides.map((guide, index) => <article className={styles.guideCard} key={guide.title}><div className={styles.guideTop}><span className={styles.guideIcon}><SupportIcon name={guide.icon} /></span><span className={styles.guideIndex}>0{index + 1}</span></div><p className={styles.guideCategory}>{guide.category}</p><h3>{guide.title}</h3><p className={styles.guideDescription}>{guide.description}</p><div className={styles.guideFooter}><span>{guide.readTime}</span><Link href={guide.href} aria-label={`Read ${guide.title}`}>Read guide <SupportIcon name="arrow" /></Link></div></article>)}</div></section>
      <section className={styles.safetyNote} aria-label="Travel safety note"><span><SupportIcon name="shield" /></span><p><strong>A note on travel safety</strong> Requirements and provider policies can change. Confirm the latest travel, visa, and fare rules with our team and the relevant authority before departure.</p></section>
    </main>
  );
}