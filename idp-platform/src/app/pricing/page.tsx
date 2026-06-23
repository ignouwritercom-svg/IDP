import PricingClient from "./PricingClient";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("pricing");
}

export default async function PricingPage() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "pricing" } });
  const name = seo?.title || DEFAULT_METADATA.pricing.title;
  const description = seo?.description || DEFAULT_METADATA.pricing.description;

  return (
    <>
      {seo?.structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/pricing" />
      )}
      <PricingClient />
    </>
  );
}
