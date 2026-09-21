import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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
