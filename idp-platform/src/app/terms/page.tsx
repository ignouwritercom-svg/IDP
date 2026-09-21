import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("terms");
}

export default async function TermsPage() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "terms" } });
  } catch { /* DB offline or missing env fallback */ }
  const name = seo?.title || DEFAULT_METADATA.terms.title;
  const description = seo?.description || DEFAULT_METADATA.terms.description;

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/terms" />
      )}
      <Header />
      <LegalContent initialTab="terms" />
      <Footer />
    </main>
  );
}
