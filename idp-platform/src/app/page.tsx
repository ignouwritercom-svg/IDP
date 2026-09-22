import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

// IMPORTANT: this used to be force-dynamic with revalidate=0, which forced
// the HOMEPAGE - the single most important page on the site - to render
// fully dynamically on every request, bypassing static/ISR caching
// entirely. That's the same failure mode already fixed in [slug]/page.tsx,
// blog/[slug]/page.tsx, idp/[slug]/page.tsx and countries/[slug]/page.tsx:
// a dynamically-rendered page streams its metadata in after </head>
// instead of including it in the static <head>, which is exactly what
// Screaming Frog was flagging. ISR with a revalidate window still keeps the
// page reasonably fresh after admin edits without paying that cost on
// every single request.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("home");
}

export default async function Home() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "home" } });
  } catch (err) {
    console.error("Home page DB error:", err);
  }
  const name = seo?.title || DEFAULT_METADATA.home.title;
  const description = seo?.description || DEFAULT_METADATA.home.description;

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="" />
      )}
      <Header />
      <HomeClient />
      <Footer />
    </main>
  );
}
