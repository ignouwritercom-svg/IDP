import PricingClient from "./PricingClient";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("pricing");
}

export default async function PricingPage() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "pricing" } });

  return (
    <>
      {seo?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      )}
      <PricingClient />
    </>
  );
}
