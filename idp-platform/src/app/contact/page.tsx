import { ContactClientPage } from "./ContactClientPage";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WebPageJsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("contact");
}

export default async function ContactPage() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "contact" } });
  const name = seo?.title || DEFAULT_METADATA.contact.title;
  const description = seo?.description || DEFAULT_METADATA.contact.description;

  return (
    <>
      {seo?.structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/contact" />
      )}
      <ContactClientPage />
    </>
  );
}
