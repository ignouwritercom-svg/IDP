import PricingClient from "./PricingClient";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("pricing");
}

export default async function PricingPage() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "pricing" } });
  } catch { /* DB offline or missing env fallback */ }
  const name = seo?.title || DEFAULT_METADATA.pricing.title;
  const description = seo?.description || DEFAULT_METADATA.pricing.description;

  return (
    <>
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/pricing" />
      )}
      <PricingClient />
    </>
  );
}
