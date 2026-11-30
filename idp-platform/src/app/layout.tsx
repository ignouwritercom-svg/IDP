import type { Metadata } from "next";
import localFont from "next/font/local";
import { GeoProvider } from "@/components/GeoProvider";
import { OrganizationJsonLd } from "@/components/JsonLd";
import Script from "next/script";
import "./globals.css";
import "@/components/country-explorer/country-explorer.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-MKGSBD37";
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-18268535877";
const IS_PROD = process.env.NODE_ENV === "production";

// DM Sans is self-hosted (variable font, weights 100-1000, latin subset; SIL OFL licence in ./fonts).
// It used to load through next/font/google, whose build-time download of this one font broke the
// Vercel (Turbopack) build with "next/font/google queries have exactly one entry".
const dmSans = localFont({
  src: [{ path: "./fonts/dm-sans-latin-wght-normal.woff2", weight: "100 1000", style: "normal" }],
  variable: "--font-dmsans",
  display: "swap",
  preload: true,
});
// Sora and Geist Mono are self-hosted for the same reason (variable fonts, latin subset, SIL OFL licences in ./fonts).
const sora = localFont({
  src: [{ path: "./fonts/sora-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-sora",
  display: "swap",
  preload: true,
});
const geistMono = localFont({
  src: [{ path: "./fonts/geist-mono-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false, // Only used in admin/code blocks
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "International Driving Permit",
    template: "%s",
  },
  description:
    "Apply for your International Driving Permit online. Accepted in 189+ countries. Fast digital delivery in 2–4 hours. 100% money-back guarantee.",
  keywords: [
    "international driving permit",
    "IDP online",
    "driving permit abroad",
    "international drivers license",
    "idp apply online",
  ],
  icons: {
    icon: "/images/dia-logo.png",
    shortcut: "/images/dia-logo.png",
    apple: "/images/dia-logo.png",
  },
  openGraph: {
    type: "website",
    siteName: "Driving International Association",
    title: "International Driving Permit (IDP) | Apply Online",
    description:
      "Apply for your International Driving Permit online. Accepted in 189+ countries.",
    url: APP_URL,
    images: [{ url: "/og-home.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "International Driving Permit (IDP) | Apply Online",
    description: "Apply for your IDP online. Accepted in 189+ countries.",
    images: ["/og-home.jpg"],
  },
  robots: { index: true, follow: true },
};

import { LanguageTranslator } from "@/components/LanguageTranslator";
import { CMSProvider } from "@/components/CMSProvider";
import { getCmsDataSafe } from "@/lib/cmsData";
import { CookieConsent } from "@/components/CookieConsent";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { HOME_FAQS_KEY } from "@/lib/homeFaqs";

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cmsInitialData = await getCmsDataSafe();
  // The homepage receives these answers separately. Avoid shipping the whole
  // FAQ list in the shared CMS payload on every country/account page.
  const clientCmsData = Object.fromEntries(Object.entries(cmsInitialData).filter(([key]) => key !== HOME_FAQS_KEY));
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${sora.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-bg-custom text-text-custom">
        {IS_PROD && (
          <>
            {/* Google Consent Mode v2 Default */}
            <Script id="google-consent-mode" strategy="beforeInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('consent', 'default', {
                  'ad_storage': 'denied',
                  'ad_user_data': 'denied',
                  'ad_personalization': 'denied',
                  'analytics_storage': 'denied',
                  'wait_for_update': 500
                });
              `}
            </Script>

            {/* A GTM container may have no Ads tag configured. Preserve the
                standalone Ads setup until ownership is verified in GTM. */}
            {GOOGLE_ADS_ID && (
              <>
                <Script
                  src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
                  strategy="lazyOnload"
                />
                <Script id="google-gtag" strategy="lazyOnload">
                  {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());

                    gtag('config', '${GOOGLE_ADS_ID}');
                  `}
                </Script>
              </>
            )}

            {/* Google Tag Manager */}
            {GTM_ID && (
              <>
                <Script id="gtm-core" strategy="lazyOnload">
                  {`
                    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer','${GTM_ID}');
                  `}
                </Script>
                <noscript>
                  <iframe
                    src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                    height="0"
                    width="0"
                    style={{ display: 'none', visibility: 'hidden' }}
                  />
                </noscript>
              </>
            )}

          </>
        )}
        <OrganizationJsonLd />
        <CMSProvider initialData={clientCmsData}>
          <GeoProvider>
            {children}
            <LanguageTranslator />
            <CookieConsent />
            <FloatingWhatsApp />
          </GeoProvider>
        </CMSProvider>
      </body>
    </html>
  );
}
