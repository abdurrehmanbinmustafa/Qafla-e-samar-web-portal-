"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialLinks } from "@/components/layout/social-links";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/language/language-context";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/umrah", items: [["Umrah", "/umrah"], ["Hotels", "/hotels"], ["Tickets", "/tickets"]] },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Become a partner", href: "/partner", isCta: true },
  { label: "Get in touch", href: "/contact", isCta: true },
];

export function GlobalHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();
  const { user, loading, signOut } = useAuth();
  const isLoggedIn = !loading && Boolean(user);
  const profileHref = user?.role === "PARTNER" ? "/partner/dashboard" : "/account";
  const mobileNavigation = [
    navigation[0],
    { label: "My account", href: isLoggedIn ? profileHref : "/login" },
    ...navigation.slice(1),
  ];

  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = root.style.overflow;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    return () => {
      body.style.position = previousBodyStyles.position;
      body.style.top = previousBodyStyles.top;
      body.style.width = previousBodyStyles.width;
      body.style.overflow = previousBodyStyles.overflow;
      root.style.overflow = previousRootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="site-header">
      <div className="utility-bar">
        <span>{t("Thoughtful travel planning, wherever you are going.")}</span>
        <div className="utility-contact-group"><a href="tel:+923390971125">+92 339 0971125</a><span aria-hidden="true">|</span><a href="mailto:Qafla.e.samar@gmail.com">Qafla.e.samar@gmail.com</a><SocialLinks placement="header" /></div>
      </div>
      <div className="main-navigation">
        <a className="brand" href="/" aria-label="Qafla-e-Samar (PVT) Ltd home">
          <img className="brand-logo" src="/QS_Logo.jpeg" alt="" aria-hidden="true" />
          <span className="brand-name">Qafla-e-Samar (PVT) Ltd</span>
        </a>
        <nav className="primary-nav" aria-label="Primary navigation">
          {navigation.map((item) => item.items ? (
            <div className="nav-item has-submenu" key={item.label}>
              <a href={item.href} className="nav-link" onClick={() => setIsOpen(false)}>{t(item.label)}</a>
              <div className="nav-submenu" aria-label={`${item.label} submenu`}>
                {item.items.map(([subLabel, subHref]) => <a href={subHref} key={subLabel}>{t(subLabel)}</a>)}
              </div>
            </div>
          ) : (
            <a href={item.href} key={item.label} className={item.isCta ? "nav-link partner-cta-link" : "nav-link"}>
              {t(item.label)}{item.label === "Get in touch" ? <span aria-hidden="true">&nbsp; -&gt;</span> : null}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          {user && !loading ? (
            <>
              <details className="header-account">
                <summary className="header-icon-button" aria-label={t("Open account menu")} title={t("Open account menu")}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="3.25" />
                    <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
                  </svg>
                </summary>
                <div className="account-menu">
                  <div className="account-menu-identity">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <a className="account-menu-link" href={profileHref}>
                    {user.role === "PARTNER" ? t("Partner dashboard") : t("Open profile")}
                    <span aria-hidden="true">-&gt;</span>
                  </a>
                  <button className="account-menu-signout" type="button" onClick={() => void handleSignOut()}>{t("Sign out")}</button>
                </div>
              </details>
              <button className="header-icon-button header-signout" type="button" aria-label={t("Sign out")} title={t("Sign out")} onClick={() => void handleSignOut()}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" />
                  <path d="M14 8l4 4-4 4M8 12h10" />
                </svg>
              </button>
            </>
          ) : (
            <a className="header-icon-button" href="/login" aria-label={t("Sign in")} title={t("Sign in")}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="3.25" />
                <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
              </svg>
            </a>
          )}
          <button className="menu-button" type="button" aria-expanded={isOpen} aria-controls="mobile-navigation" onClick={() => setIsOpen((open) => !open)}>
            <span className="sr-only">{isOpen ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true">{isOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      {isOpen ? <nav className="mobile-navigation" id="mobile-navigation" aria-label="Mobile navigation">
        <div className="mobile-nav-tabs">
          {mobileNavigation.map((item) => item.items ? (
            <div className="mobile-nav-group" key={item.label}>
              <button
                className="mobile-nav-tab mobile-nav-tab-group"
                type="button"
                aria-expanded={isServicesOpen}
                aria-controls="mobile-services-submenu"
                onClick={() => setIsServicesOpen((open) => !open)}
              >
                {t(item.label)}
                <span className={`mobile-nav-chevron${isServicesOpen ? " is-open" : ""}`} aria-hidden="true">↗</span>
              </button>
              {isServicesOpen ? (
                <div className="mobile-nav-submenu" id="mobile-services-submenu">
                  {item.items.map(([subLabel, subHref]) => <a className="mobile-nav-subtab" href={subHref} key={subLabel} onClick={() => setIsOpen(false)}>{t(subLabel)}</a>)}
                </div>
              ) : null}
            </div>
          ) : <a className={item.isCta ? "mobile-nav-tab mobile-nav-partner-cta" : "mobile-nav-tab"} href={item.href} key={item.label} onClick={() => setIsOpen(false)}>{t(item.label)}{item.label === "Get in touch" ? <span aria-hidden="true">&nbsp; -&gt;</span> : null}</a>)}
        </div>
        <div className="mobile-nav-footer">
          {isLoggedIn ? (
            <button className="mobile-nav-tab mobile-nav-button" type="button" onClick={() => { setIsOpen(false); void handleSignOut(); }}>{t("Sign out")}</button>
          ) : null}
        </div>
      </nav> : null}
    </header>
  );
}
