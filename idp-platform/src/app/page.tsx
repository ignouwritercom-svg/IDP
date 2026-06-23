import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("home");
}

export default async function Home() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "home" } });
  const name = seo?.title || DEFAULT_METADATA.home.title;
  const description = seo?.description || DEFAULT_METADATA.home.description;

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      {seo?.structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="" />
      )}
      <Header />
      <HomeClient />
      <Footer />
    </main>
  );
}
