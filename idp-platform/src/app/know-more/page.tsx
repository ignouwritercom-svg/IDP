import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { KnowMoreClientPage } from "@/components/KnowMoreClientPage";
import { WebPageJsonLd } from "@/components/JsonLd";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Know More — IDP Guides, Road Safety & Travel Resources",
  description:
    "Explore expert guides on international driving permits, road safety, transport licensing, travel tips, and legal compliance from Driving International Association.",
  alternates: { canonical: `${APP_URL}/know-more` },
  openGraph: {
    type: "website",
    title: "Know More Resource Hub",
    description: "Expert IDP and driving resources organized by category.",
    url: `${APP_URL}/know-more`,
    siteName: "Driving International Association",
  },
};

export default async function KnowMorePage() {
  let pages: { id: string; title: string; slug: string; category: string; updatedAt: Date }[] = [];
  try {
    pages = await prisma.$queryRaw<
      { id: string; title: string; slug: string; category: string; updatedAt: Date }[]
    >`
      SELECT id, title, slug,
             COALESCE(category, 'General') AS category,
             "updatedAt"
      FROM "Page"
      WHERE "isActive" = true
      ORDER BY category ASC, title ASC
    `;
  } catch { /* DB offline fallback */ }

  // Get distinct categories count
  const cats = Array.from(new Set(pages.map(p => p.category || "General")));

  return (
    <main className="flex-1 flex flex-col bg-white">
      <WebPageJsonLd
        name="Know More — IDP Guides, Road Safety & Travel Resources"
        description="Explore expert guides on international driving permits, road safety, transport licensing, travel tips, and legal compliance from Driving International Association."
        urlPath="/know-more"
      />
      <Header />

      {/* Hero */}
      <div className="bg-gradient-to-br from-navy via-[#0022aa] to-blue py-16 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,white,transparent_70%)]" />
        <div className="relative max-w-2xl mx-auto">
          <span className="inline-block bg-white/10 border border-white/20 text-white/80 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            Resource Hub
          </span>
          <h1 className="font-sora text-3xl md:text-5xl font-black text-white leading-tight mb-4">
            Know More
          </h1>
          <p className="text-white/70 text-sm md:text-base font-bold max-w-lg mx-auto">
            Expert guides on international driving, road safety, licensing, and travel — all in one place.
          </p>
          <p className="text-white/50 text-xs mt-3 font-bold">
            {pages.length} article{pages.length !== 1 ? "s" : ""} across {cats.length} categories
          </p>
        </div>
      </div>

      {/* Interactive content list */}
      <KnowMoreClientPage initialPages={JSON.parse(JSON.stringify(pages))} />

      <Footer />
    </main>
  );
}
