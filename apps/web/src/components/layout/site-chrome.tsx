"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { GlobalFooter } from "@/components/layout/global-footer";
import { GlobalHeader } from "@/components/layout/global-header";
import { PartnerHeader } from "@/components/layout/partner-header";
import { WhatsAppSupportButton } from "@/components/layout/whatsapp-support-button";
import { useAuth } from "@/features/auth/auth-context";
import { useEffect } from "react";

type SiteChromeProps = { children: React.ReactNode };

export function SiteChrome({ children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const showContactPrompt = pathname !== "/partner";
  const { user, loading } = useAuth();
  const isPartnerRoute =
    (pathname === "/partner" || pathname.startsWith("/partner/")) &&
    !pathname.startsWith("/partner/login");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = document.querySelectorAll<HTMLElement>(
      "main > *, footer, .site-footer-slogan, .site-contact-prompt",
    );
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("site-reveal-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
    );

    elements.forEach((element) => {
      element.classList.add("site-reveal");
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      elements.forEach((element) => {
        element.classList.remove("site-reveal", "site-reveal-visible");
      });
    };
  }, [pathname]);

  if (isAdminRoute) return <>{children}<WhatsAppSupportButton /></>;
  if (isPartnerRoute && !loading && user?.role === "PARTNER") {
    return <><PartnerHeader />{children}<WhatsAppSupportButton /></>;
  }

  return (
    <>
      <GlobalHeader />
      {children}
      {showContactPrompt ? (
        <section className="site-contact-prompt bg-[#F7F4F9]">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10 md:flex-row md:items-center md:justify-between lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6B15]">We are here to help</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#2B1B38] sm:text-3xl">Have any questions?</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5B4D68] sm:text-base">
                Our team is ready to help with your bookings, packages, and travel plans.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#2B1B38] transition hover:-translate-y-0.5 hover:bg-[#e0bb4f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B1B38] md:w-auto"
            >
              Get in Touch
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      ) : null}
      <p className="site-footer-slogan">We believe not only Business but a strong Relationship</p>
      <GlobalFooter />
      <WhatsAppSupportButton />
    </>
  );
}
