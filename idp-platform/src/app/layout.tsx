import type { Metadata } from "next";
import { DM_Sans, Sora, Geist_Mono } from "next/font/google";
import { GeoProvider } from "@/components/GeoProvider";
import { OrganizationJsonLd } from "@/components/JsonLd";
import Script from "next/script";
import "./globals.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MKGSBD37";
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18268535877";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const IS_PROD = process.env.NODE_ENV === "production";

const dmSans = DM_Sans({
  variable: "--font-dmsans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  weight: ["400", "500", "600", "700", "800", "900"],
});
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  weight: ["700", "800"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
import { prisma } from "@/lib/prisma";
import { ClerkProvider } from "@/lib/clerk";

async function getCMSData() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          startsWith: "site_edit:",
        },
      },
    });

    const cmsData: Record<string, string> = {};
    settings.forEach((s) => {
      cmsData[s.key] = s.value;
    });

    return cmsData;
  } catch (e) {
    console.error("Failed to fetch CMS settings on server:", e);
    return {};
  }
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const initialCmsData = await getCMSData();

  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${sora.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Preconnect/dns-prefetch to key third-party origins for faster resource loading */}
        <link rel="dns-prefetch" href="https://flagcdn.com" />
        <link rel="dns-prefetch" href="https://translate.google.com" />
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

            {/* Google Tag (gtag.js) */}
            {GOOGLE_ADS_ID && (
              <>
                <Script
                  src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
                  strategy="afterInteractive"
                />
                <Script id="google-gtag" strategy="afterInteractive">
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
              <Script id="gtm-core" strategy="afterInteractive">
                {`
                  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                  })(window,document,'script','dataLayer','${GTM_ID}');
                `}
              </Script>
            )}

            {/* Microsoft Clarity */}
            {CLARITY_ID && (
              <Script id="clarity-tracking" strategy="lazyOnload">
                {`
                  (function(c,l,a,r,i,t,y){
                      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                  })(window,document,"clarity","script","${CLARITY_ID}");
                `}
              </Script>
            )}
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col font-sans bg-bg-custom text-text-custom">
        {IS_PROD && GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <OrganizationJsonLd />
        <CMSProvider initialData={initialCmsData}>
          <ClerkProvider>
            <GeoProvider>
              {children}
              <LanguageTranslator />
            </GeoProvider>
          </ClerkProvider>
        </CMSProvider>
      </body>
    </html>
  );
}
