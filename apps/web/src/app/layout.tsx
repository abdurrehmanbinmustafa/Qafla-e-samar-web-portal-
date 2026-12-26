import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/site-chrome";
import { AuthProvider } from "@/features/auth/auth-context";
import { LanguageProvider } from "@/features/language/language-context";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "Qafla-e-Samar (PVT) Ltd | Travel with confidence",
  description: "Explore Umrah packages and thoughtful travel support.",
  icons: {
    icon: "/QS_Logo.jpeg",
    shortcut: "/QS_Logo.jpeg",
    apple: "/QS_Logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} font-sans antialiased`}>
        <LanguageProvider>
          <AuthProvider>
            <SiteChrome>{children}</SiteChrome>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
