import Link from "next/link";
import { type CSSProperties, useState } from "react";

const footerSections = [
  {
    title: "Services",
    links: [
      { label: "Flights", href: "/flights" },
      { label: "Hotels", href: "/hotels" },
      { label: "Hajj", href: "/hajj" },
      { label: "Umrah Packages", href: "/umrah" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

const contactLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "Help Center", href: "/support" },
  { label: "FAQs", href: "/faq" },
];

const contactItems = [
  {
    label: "Call us",
    value: "+92 339 0971125",
    href: "tel:+923390971125",
    icon: "phone",
  },
  {
    label: "Email us",
    value: "Qafla.e.samar@gmail.com",
    href: "mailto:Qafla.e.samar@gmail.com",
    icon: "mail",
  },
  {
    label: "Visit office",
    value: "Office No. 17, Shalimar Plaza, Aziz Bhatti Road, Rawalpindi",
    href: "https://maps.google.com/?q=Office+No.+17,+Shalimar+Plaza,+Aziz+Bhatti+Road,+Rawalpindi",
    icon: "location",
  },
];

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1EdLFh5XSX/",
    icon: "facebook",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/qaflaesamar?stkn=OWhlNXdzZmxoMmF0",
    icon: "instagram",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@qafla.e.samar",
    icon: "tiktok",
  },
];

const desktopHeadingStyle: CSSProperties = {
  borderBottom: "1px solid rgba(212, 175, 55, 0.32)",
  color: "#d4af37",
  fontSize: "0.76rem",
  fontWeight: 700,
  letterSpacing: "0.14em",
  lineHeight: 1.3,
  margin: "0 0 1rem",
  paddingBottom: "0.75rem",
  textTransform: "uppercase",
};

function Icon({ type }: { type: string }) {
  const className = "h-4 w-4";

  switch (type) {
    case "phone":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.61 2.62a2 2 0 0 1-.45 2.11L8 9.91a16 16 0 0 0 6.09 6.09l1.46-1.27a2 2 0 0 1 2.11-.45c.84.28 1.72.49 2.62.61A2 2 0 0 1 22 16.92Z" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M4 7l8 6 8-6" />
        </svg>
      );
    case "location":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s6-5.39 6-11a6 6 0 1 0-12 0c0 5.61 6 11 6 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M13.5 21v-8h2.7l.4-3h-3.1V7.5c0-.9.3-1.5 1.6-1.5H17V3.1c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.7-4.5 4.8V10H7v3h2.8v8h3.7Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M19.6 7.6a6.6 6.6 0 0 1-4.1-1.4v8.1a5.8 5.8 0 1 1-5-5.7v3.1a2.8 2.8 0 1 0 2 2.7V2.5h3a6.6 6.6 0 0 0 4.1 4.1v3Z" />
        </svg>
      );
    default:
      return null;
  }
}

export function GlobalFooter() {
  const [openFooterSection, setOpenFooterSection] = useState<string | null>(null);
  const mobileFooterSections = [
    {
      title: "Services",
      links: [
        { label: "Flights", href: "/flights" },
        { label: "Hotels", href: "/hotels" },
        { label: "Hajj", href: "/hajj" },
        { label: "Umrah Packages", href: "/umrah" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: "Contact Us", href: "/contact" },
        { label: "Help Center", href: "/support" },
        { label: "FAQs", href: "/faq" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Terms & Conditions", href: "/terms" },
        { label: "Privacy Policy", href: "/privacy" },
      ],
    },
  ];

  return (
    <footer className="relative mt-20 border-t border-[#D4AF37]/35 bg-[#2B1B38] text-white">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(212,175,55,0.08),_transparent_26%)]" />

      <div className="relative mx-auto w-full max-w-[1680px] px-4 py-8 sm:px-6 lg:px-10 2xl:px-16">
        <div className="footer-desktop-layout grid gap-8 md:grid-cols-2 xl:grid-cols-[minmax(0,1.05fr)_repeat(3,minmax(0,1fr))] xl:gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#3D254C] shadow-[0_0_20px_rgba(212,175,55,0.12)]">
                <img src="/QS_Logo.jpeg" alt="Qafla-e-Samar (PVT) Ltd" className="h-7 w-7 rounded-xl object-cover" />
              </div>
              <span className="text-[0.95rem] font-semibold tracking-[0.18em] text-white">
                Qafla-e-Samar (PVT) Ltd
              </span>
            </div>

            <p className="text-base text-white/70">Travel with clarity, care, and confidence.</p>
          </div>

          {footerSections.slice(0, 1).map((section) => (
            <div className="space-y-4" key={section.title}>
              <h3 style={desktopHeadingStyle}>
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/75 transition-colors duration-200 hover:text-[#D4AF37]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-3">
            <h3 style={desktopHeadingStyle}>
              Contact
            </h3>
            {contactItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                className="group flex w-full items-center gap-2.5 text-sm leading-relaxed text-white/75 transition-colors hover:text-[#F5D77D]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/8 text-[#F3D46D]">
                  <Icon type={item.icon} />
                </span>
                <span className="min-w-0 break-words">{item.value}</span>
              </a>
            ))}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/10 px-4 py-2 text-[0.65rem] font-medium tracking-[0.14em] text-[#F3D46D] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37]/18"
              >
                GET IN TOUCH
              </Link>
              <div className="flex items-center gap-2">
                {socialLinks.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.name}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#3F2A4A] text-[#F2D77D] transition-all duration-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10"
                  >
                    <Icon type={item.icon} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {footerSections.slice(1).map((section) => (
            <div className="space-y-4" key={section.title}>
              <h3 style={desktopHeadingStyle}>
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/75 transition-colors duration-200 hover:text-[#D4AF37]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-mobile-accordion" aria-label="Footer navigation">
          {mobileFooterSections.map((section) => {
            const isOpen = openFooterSection === section.title;
            const panelId = `footer-mobile-${section.title.toLowerCase()}`;

            return (
              <section className="footer-mobile-section" key={section.title}>
                <h3>
                  <button
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    type="button"
                    onClick={() => setOpenFooterSection(isOpen ? null : section.title)}
                  >
                    <span>{section.title}</span>
                    <span className="footer-mobile-toggle" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </button>
                </h3>
                <div className="footer-mobile-panel" id={panelId} hidden={!isOpen}>
                  {section.title === "Contact" ? (
                    <div className="footer-mobile-contact-list">
                      {contactItems.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target={item.href.startsWith("http") ? "_blank" : undefined}
                          rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                        >
                          <Icon type={item.icon} />
                          <span>{item.value}</span>
                        </a>
                      ))}
                    </div>
                  ) : null}
                  <ul>
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link href={link.href}>{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                  {section.title === "Contact" ? (
                    <div className="footer-mobile-contact-actions">
                      <Link href="/contact">GET IN TOUCH</Link>
                      <div className="footer-mobile-social-links">
                        {socialLinks.map((item) => (
                          <a key={item.name} href={item.href} target="_blank" rel="noreferrer" aria-label={item.name}>
                            <Icon type={item.icon} />
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>

        <div className="footer-copyright mt-8 border-t border-white/10 pt-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-sm text-white/60">© 2026 Qafla-e-Samar (PVT) Ltd. All rights reserved.</div>
            <p className="m-0 text-center text-sm text-white/60 md:text-right">
              Developed by{" "}
              <a href="https://www.bitneka.com" target="_blank" rel="noreferrer" className="font-medium text-white/80 transition-colors hover:text-[#D4AF37]">
                Bitneka
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
