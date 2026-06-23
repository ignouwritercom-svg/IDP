import { ContactClientPage } from "./ContactClientPage";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("contact");
}

export default async function ContactPage() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "contact" } });

  return (
    <>
      {seo?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      )}
      <ContactClientPage />
    </>
  );
}
