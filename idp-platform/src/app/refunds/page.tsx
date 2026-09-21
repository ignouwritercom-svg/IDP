import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("refunds");
}

export default async function RefundsPage() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "refunds" } });
  } catch { /* DB offline or missing env fallback */ }
  const name = seo?.title || DEFAULT_METADATA.refunds.title;
  const description = seo?.description || DEFAULT_METADATA.refunds.description;

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/refunds" />
      )}
      <Header />
      <LegalContent initialTab="refunds" />
      <Footer />
    </main>
  );
}
