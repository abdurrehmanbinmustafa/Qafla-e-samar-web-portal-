"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/auth-context";

const links = [["Dashboard", "/partner/dashboard"], ["Packages", "/umrah"], ["Tickets", "/partner/tickets"], ["Account", "/account"]] as const;

export function PartnerHeader() {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const name = user?.name ?? "Partner";

  const logout = async () => {
    await signOut();
    window.location.href = "/partner/login";
  };

  return <header className="partner-header"><div className="partner-header-inner"><a className="partner-brand" href="/partner/dashboard" aria-label="Partner dashboard"><img src="/QS_Logo.jpeg" alt="" aria-hidden="true" /><span><b>Qafla-e-Samar (PVT) Ltd</b><small>Partner workspace</small></span></a><nav className="partner-nav" aria-label="Partner navigation">{links.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav><div className="partner-header-actions"><span className="partner-user-name">{name}</span><button type="button" className="partner-signout" onClick={() => void logout()}>Sign out</button>  <button type="button" className="partner-menu-button" aria-expanded={isOpen} aria-controls="partner-mobile-navigation" onClick={() => setIsOpen((open) => !open)}><span className="sr-only">{isOpen ? "Close menu" : "Open menu"}</span>{isOpen ? "×" : "☰"}</button></div></div>{isOpen ? <nav className="partner-mobile-nav" id="partner-mobile-navigation" aria-label="Mobile partner navigation">{links.map(([label, href]) => <a className="partner-mobile-tab" href={href} key={href} onClick={() => setIsOpen(false)}>{label}</a>)}<button className="partner-mobile-tab partner-mobile-button" type="button" onClick={() => void logout()}>Sign out</button></nav> : null}</header>;
}
