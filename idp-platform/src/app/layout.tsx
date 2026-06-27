import type { Metadata } from "next";
import { DM_Sans, Sora, Geist_Mono } from "next/font/google";
import { GeoProvider } from "@/components/GeoProvider";
import { OrganizationJsonLd } from "@/components/JsonLd";
import "./globals.css";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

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
        {/* Preconnect to key third-party origins for faster resource loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://flagcdn.com" />
        <link rel="dns-prefetch" href="https://translate.google.com" />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-bg-custom text-text-custom">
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
