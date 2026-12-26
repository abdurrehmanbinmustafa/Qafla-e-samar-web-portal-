"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function WhatsAppSupportButton() {
  const pathname = usePathname();
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    const footerCopyright = document.querySelector(".footer-copyright");
    if (!button || !footerCopyright || !("IntersectionObserver" in window)) {
      button?.classList.remove("is-near-footer");
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      button.classList.toggle("is-near-footer", entry.isIntersecting);
    });
    observer.observe(footerCopyright);
    return () => {
      observer.disconnect();
      button.classList.remove("is-near-footer");
    };
  }, [pathname]);

  return (
    <a
      className="whatsapp-support-button"
      ref={buttonRef}
      href="https://wa.me/923390971125?text=Hello%20Qafla-e-Samar%2C%20I%20need%20travel%20support."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open WhatsApp chat with Qafla-e-Samar"
      title="WhatsApp"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M20.52 3.48A11.85 11.85 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.6 5.96L.05 24l6.27-1.64a11.9 11.9 0 0 0 5.76 1.47h.01c6.58 0 11.93-5.35 11.93-11.93a11.85 11.85 0 0 0-3.5-8.42ZM12.09 21.8h-.01a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.72.98.99-3.63-.24-.37a9.85 9.85 0 0 1-1.51-5.27c0-5.45 4.43-9.88 9.88-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88Zm5.42-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.09 4.5.71.3 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}
