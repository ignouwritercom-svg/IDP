import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WebPageJsonLd } from "@/components/JsonLd";
import { CountryDirectory } from "@/components/country-explorer/CountryExplorer";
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
        <CountryDirectory guides={guides} />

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
