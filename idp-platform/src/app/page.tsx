import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("home");
}

export default async function Home() {
  const seo = await prisma.seoMeta.findUnique({ where: { pageKey: "home" } });

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      {seo?.structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.structuredData }}
        />
      )}
      <Header />
      <HomeClient />
      <Footer />
    </main>
  );
}
