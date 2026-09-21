import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("privacy");
}

export default async function PrivacyPage() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "privacy" } });
  } catch { /* DB offline or missing env fallback */ }
  const name = seo?.title || DEFAULT_METADATA.privacy.title;
  const description = seo?.description || DEFAULT_METADATA.privacy.description;

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/privacy" />
      )}
      <Header />
      <LegalContent initialTab="privacy" />
      <Footer />
    </main>
  );
}
