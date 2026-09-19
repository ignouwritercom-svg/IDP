import type { Metadata } from "next";
import { ApplyNowClient } from "./ApplyNowClient";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const metadata: Metadata = {
  title: "Apply for International Driving Permit Online | Driving International Association",
  description: "Apply for your IDP online in minutes. Instant digital delivery, accepted in 189+ countries. 100% money-back guarantee. Start your application now.",
  alternates: {
    canonical: `${APP_URL}/apply-now`,
  },
  openGraph: {
    type: "website",
    title: "Apply for IDP Online — Driving International Association",
    description: "Get your International Driving Permit in minutes. Digital delivery, accepted in 189+ countries.",
    url: `${APP_URL}/apply-now`,
    siteName: "Driving International Association",
    images: [{ url: `${APP_URL}/og-home.jpg`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Apply for IDP Online — Driving International Association",
    description: "Get your International Driving Permit in minutes. Digital delivery, accepted in 189+ countries.",
    images: [`${APP_URL}/og-home.jpg`],
  },
  robots: { index: true, follow: true },
};

export default function ApplyNowPage() {
  return <ApplyNowClient />;
}
