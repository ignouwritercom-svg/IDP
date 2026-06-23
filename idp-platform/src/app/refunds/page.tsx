import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("refunds");
}

export default async function RefundsPage() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "refunds" } });

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      {seo?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      )}
      <Header />
      <LegalContent initialTab="refunds" />
      <Footer />
    </main>
  );
}
