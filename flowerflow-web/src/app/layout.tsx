import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CookieConsent } from "@/components/CookieConsent";
import "./globals.css";

/**
 * Heading font — Cormorant Garamond, used for h1/h2/h3 across the site.
 * Loaded with multiple weights to support both regular titles and emphasized
 * numerals in the dashboard KPI cards.
 */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

/**
 * Body font — DM Sans, sans-serif. The site reads naturally at small sizes
 * and pairs cleanly with the serif headings.
 */
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://flowerflow.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "FlowerFlow AI · WhatsApp Automation for Florists",
  description:
    "FlowerFlow AI turns WhatsApp messages into flower sales automatically. 24/7 AI assistant, automatic order taking, delivery confirmations, and a live analytics dashboard for modern florists.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "FlowerFlow AI · WhatsApp Automation for Florists",
    description:
      "AI-powered customer service and sales automation for modern florists. Never miss an order again.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowerFlow AI · WhatsApp Automation for Florists",
    description:
      "AI-powered customer service and sales automation for modern florists.",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%8C%B8%3C/text%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#e07a99",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
        <body>
          <ErrorBoundary>
            {children}
            <CookieConsent />
          </ErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  );
}
