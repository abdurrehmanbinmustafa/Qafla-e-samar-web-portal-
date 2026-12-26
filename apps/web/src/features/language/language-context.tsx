"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Locale = "en" | "ur";
type LanguageContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (english: string) => string };

declare global {
  interface Window {
    google?: { translate?: { TranslateElement?: new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, element: string) => unknown } };
    googleTranslateElementInit?: () => void;
  }
}

const translations: Record<string, string> = {
  "Thoughtful travel planning, wherever you are going.": "Jahan bhi jana ho, soch samajh kar safar ki planning.",
  "Home": "Home",
  "Services": "Services",
  "Umrah": "Umrah",
  "Hotels": "Hotels",
  "Tickets": "Tickets",
  "Contact": "Rabita",
  "Profile": "Profile",
  "Sign in": "Dakhil hon",
  "Start planning": "Planning shuru karein",
  "Find your next journey.": "Apna agla safar dhoondhein.",
  "Explore Umrah packages": "Umrah packages dekhein",
  "Your journey begins here": "Aapka safar yahan se shuru hota hai",
  "Search. Compare. Book.": "Dhoondhein. Muqabla karein. Book karein.",
  "Umrah packages and thoughtful travel support, all in one place.": "Umrah packages aur behtareen safri madad, sab aik jagah.",
  "Travel with trust, comfort and confidence.": "Bharosay, aaram aur itminan ke saath safar karein.",
  "Umrah packages": "Umrah packages",
  "Human support": "Insani madad",
  "Explore Umrah": "Umrah dekhein",
  "My profile": "Mera profile",
  "Spiritual journeys": "Rohani safar",
  "Umrah packages designed around peace of mind.": "Umrah packages, sukoon-e-dil ke liye tayyar.",
  "View all packages": "Tamam packages dekhein",
  "Company": "Company",
  "About Us": "Hamare bare mein",
  "Our Vision": "Hamari vision",
  "Our Mission": "Hamari mission",
  "Support": "Madad",
  "Contact Us": "Hum se rabita karein",
  "FAQs": "Aam sawalat",
  "Other Services": "Digar services",
  "Hajj": "Hajj",
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("qafla-locale");
    if (saved === "ur") setLocale("ur");
  }, []);

  useEffect(() => {
    window.localStorage.setItem("qafla-locale", locale);
    document.documentElement.lang = locale === "ur" ? "ur" : "en";
    document.documentElement.dir = locale === "ur" ? "rtl" : "ltr";
    if (locale === "ur" && !document.querySelector("script[data-qafla-translator]")) {
      window.googleTranslateElementInit = () => {
        const Translator = window.google?.translate?.TranslateElement;
        if (Translator) new Translator({ pageLanguage: "en", includedLanguages: "en,ur", autoDisplay: false }, "google_translate_element");
      };
      const script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      script.dataset.qaflaTranslator = "true";
      document.body.appendChild(script);
    }
  }, [locale]);

  const changeLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    window.localStorage.setItem("qafla-locale", nextLocale);
    if (nextLocale === "ur") document.cookie = "googtrans=/en/ur; path=/";
    else document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    setLocale(nextLocale);
    window.location.reload();
  };

  const t = (english: string) => locale === "ur" ? translations[english] ?? english : english;
  return <LanguageContext.Provider value={{ locale, setLocale: changeLocale, t }}><div id="google_translate_element" className="google-translate-host" aria-hidden="true" />{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used within LanguageProvider");
  return value;
}
