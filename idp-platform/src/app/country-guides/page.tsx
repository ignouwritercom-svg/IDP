import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WebPageJsonLd } from "@/components/JsonLd";
import { CountryGuidesClient } from "@/components/CountryGuidesClient";
import { getCountryGuides } from "@/lib/countryGuides";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

// ISR: new/removed guides (Admin → Pages) show up within a few minutes.
export const revalidate = 300;

const TITLE = "Country Guides: International Driving Permit Rules by Country";
const DESCRIPTION =
  "Country-by-country International Driving Permit guides: requirements, driving rules and local tips. Find your destination, then apply online in minutes.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${APP_URL}/country-guides` },
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION, url: `${APP_URL}/country-guides` },
  robots: { index: true, follow: true },
};

export default async function CountryGuidesPage() {
  // Throws on a database failure (so a false empty page is never cached).
  const guides = await getCountryGuides();

  return (
    <>
      <WebPageJsonLd name={TITLE} description={DESCRIPTION} urlPath="/country-guides" />
      <Header />
      <main className="flex-1 flex flex-col bg-bg-custom">
        <section className="hero-gradient text-white px-4 pt-20 pb-24 text-center">
          <div className="max-w-3xl mx-auto space-y-4 relative z-10">
            <span className="eyebrow-pill">COUNTRY GUIDES</span>
            <h1 className="font-sora text-3xl sm:text-5xl font-black">IDP Country Guides</h1>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed">
              Driving rules, International Driving Permit requirements and local tips for {guides.length}+ countries.
            </p>
            <Link
              href="/apply-now"
              className="inline-block mt-2 bg-[#22c55e] hover:bg-[#16a34a] text-white font-sora font-extrabold text-sm px-8 py-3.5 rounded-xl transition-colors"
            >
              Apply for Your IDP →
            </Link>
          </div>
        </section>

        <CountryGuidesClient guides={guides} />

        <section className="bg-navy text-white text-center px-4 py-14">
          <div className="max-w-xl mx-auto space-y-3">
            <h2 className="font-sora text-2xl font-black">Don&apos;t see your destination?</h2>
            <p className="text-white/75 text-sm">We support IDP applications for travellers heading to 189+ countries.</p>
            <Link
              href="/apply-now"
              className="inline-block bg-[#22c55e] hover:bg-[#16a34a] text-white font-sora font-extrabold text-sm px-8 py-3.5 rounded-xl transition-colors"
            >
              Apply for Your IDP Online →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
