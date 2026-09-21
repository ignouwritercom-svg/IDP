import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import FaqList from "./FaqList";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { WebPageJsonLd, FaqJsonLd, CustomStructuredData } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("faqs");
}

export default async function FAQPage() {
  let faqs: any[] = [];
  let seo: any = null;
  try {
    faqs = await prisma.fAQ.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    });
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "faqs" } });
  } catch { /* DB offline or missing env fallback */ }

  const name = seo?.title || DEFAULT_METADATA.faqs.title;
  const description = seo?.description || DEFAULT_METADATA.faqs.description;

  return (
    <main className="flex-1 flex flex-col bg-[#f2f4f8]">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <>
          <WebPageJsonLd name={name} description={description} urlPath="/faq" />
          {faqs.length > 0 && <FaqJsonLd faqs={faqs.map(f => ({ question: f.question, answer: f.answer }))} />}
        </>
      )}
      <Header />

      {/* Hero */}
      <section className="bg-[#0033cc] pt-24 pb-36 px-4 text-center relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.15)_0%,transparent_60%)] pointer-events-none" />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/25 rounded-full text-[#FFD700] text-xs font-sora font-extrabold tracking-wider uppercase mb-6 backdrop-blur-sm">
            ❓ Help Center
          </div>
          <h1 className="font-sora text-4xl md:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
            International Driving Permit <em className="text-[#FFD700] not-italic">— FAQs</em>
          </h1>
          <p className="text-white/85 text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed font-sans">
            20 expert answers to the most common IDP questions. Everything you need to know before applying.
          </p>

          {/* Quick Stats Grid */}
          <div className="flex justify-center items-center gap-8 md:gap-16 flex-wrap max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-sora font-black text-[#FFD700]">20</div>
              <div className="text-white/70 text-xs font-sora font-bold mt-1 uppercase tracking-wider">Expert Answers</div>
            </div>
            <div className="w-px h-8 bg-white/20 hidden sm:block" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-sora font-black text-[#FFD700]">150+</div>
              <div className="text-white/70 text-xs font-sora font-bold mt-1 uppercase tracking-wider">Countries Covered</div>
            </div>
            <div className="w-px h-8 bg-white/20 hidden sm:block" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-sora font-black text-[#FFD700]">8 Min</div>
              <div className="text-white/70 text-xs font-sora font-bold mt-1 uppercase tracking-wider">Apply Online</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main FAQ section overlapping the hero slightly */}
      <div className="-mt-16 relative z-20">
        <FaqList faqs={faqs} />
      </div>

      <Footer />
    </main>
  );
}
