import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Know More | DIA — IDP Guides, Road Safety & Travel Resources",
  description:
    "Explore expert guides on international driving permits, road safety, transport licensing, travel tips, and legal compliance from Driving International Association.",
  alternates: { canonical: `${APP_URL}/know-more` },
  openGraph: {
    type: "website",
    title: "Know More | DIA Resource Hub",
    description: "Expert IDP and driving resources organized by category.",
    url: `${APP_URL}/know-more`,
    siteName: "Driving International Association",
  },
};

const CATEGORY_META: Record<string, { icon: string; color: string; desc: string }> = {
  "Transport & Licensing": {
    icon: "🚗",
    color: "bg-blue/10 border-blue/20 text-blue",
    desc: "Guides on driving licenses, permits, and transport regulations worldwide.",
  },
  "Road Safety": {
    icon: "🛡️",
    color: "bg-green-50 border-green-200 text-green-700",
    desc: "Best practices, regulations, and tips for safe driving abroad.",
  },
  "Travel Guides": {
    icon: "✈️",
    color: "bg-purple-50 border-purple-200 text-purple-700",
    desc: "Country-specific travel advice, car rental tips, and road trip planning.",
  },
  "Legal & Compliance": {
    icon: "⚖️",
    color: "bg-amber-50 border-amber-200 text-amber-700",
    desc: "Legal frameworks, compliance requirements, and policy documents.",
  },
  "IDP Resources": {
    icon: "📋",
    color: "bg-navy/5 border-navy/20 text-navy",
    desc: "Everything about International Driving Permits — eligibility, process, and FAQs.",
  },
  "General": {
    icon: "🌐",
    color: "bg-slate-50 border-slate-200 text-slate-700",
    desc: "General information and updates from Driving International Association.",
  },
};

export default async function KnowMorePage() {
  const pages = await prisma.$queryRaw<
    { id: string; title: string; slug: string; category: string; updatedAt: Date }[]
  >`
    SELECT id, title, slug,
           COALESCE(category, 'General') AS category,
           "updatedAt"
    FROM "Page"
    WHERE "isActive" = true
    ORDER BY category ASC, title ASC
  `;

  // Group by category
  const grouped: Record<string, typeof pages> = {};
  for (const page of pages) {
    const cat = page.category || "General";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(page);
  }

  const categories = Object.keys(grouped).sort();

  return (
    <main className="flex-1 flex flex-col bg-white">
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
            {pages.length} article{pages.length !== 1 ? "s" : ""} across {categories.length} categories
          </p>
        </div>
      </div>

      {/* No content fallback */}
      {pages.length === 0 && (
        <div className="flex-1 flex items-center justify-center py-24 text-center px-4">
          <div>
            <p className="text-4xl mb-4">📚</p>
            <h2 className="font-sora font-black text-navy text-xl mb-2">No articles published yet</h2>
            <p className="text-muted text-sm">Check back soon — our team is actively adding resources.</p>
          </div>
        </div>
      )}

      {/* Categories Grid */}
      {categories.length > 0 && (
        <div className="max-w-6xl mx-auto w-full px-4 py-12 space-y-12">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat] || { icon: "📄", color: "bg-slate-50 border-slate-200 text-slate-700", desc: "" };
            const catPages = grouped[cat];

            return (
              <section key={cat} id={encodeURIComponent(cat.toLowerCase().replace(/\s+/g, "-"))}>
                {/* Category header */}
                <div className={`flex items-start gap-4 p-5 rounded-2xl border ${meta.color} mb-6`}>
                  <span className="text-3xl">{meta.icon}</span>
                  <div>
                    <h2 className="font-sora font-black text-xl">{cat}</h2>
                    {meta.desc && <p className="text-sm font-bold opacity-70 mt-0.5">{meta.desc}</p>}
                    <p className="text-xs font-black opacity-50 mt-1 uppercase tracking-wider">
                      {catPages.length} article{catPages.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {/* Pages grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {catPages.map((page) => (
                    <Link
                      key={page.id}
                      href={`/${page.slug}`}
                      className="group border border-border-custom bg-white hover:border-blue hover:shadow-lg hover:shadow-blue/5 rounded-2xl p-5 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sora font-black text-navy text-sm group-hover:text-blue transition-colors leading-snug flex-1">
                          {page.title}
                        </h3>
                        <span className="text-blue opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5">→</span>
                      </div>
                      <p className="text-[10px] text-muted font-bold mt-2 uppercase tracking-wider">
                        Updated {new Date(page.updatedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <Footer />
    </main>
  );
}
