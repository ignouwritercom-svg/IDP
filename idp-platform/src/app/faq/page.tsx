import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "FAQ — International Driving Permit | Driving International Association",
  description: "Frequently asked questions about International Driving Permits.",
};

const categories = ["General", "Application", "Payment", "Delivery", "Legal"];

export default async function FAQPage() {
  const faqs = await prisma.fAQ.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });

  // Group by category
  const grouped: Record<string, typeof faqs> = {};
  faqs.forEach((f) => {
    const cat = f.category || "General";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(f);
  });

  return (
    <main className="flex-1 flex flex-col">
      <Header />

      {/* Hero */}
      <section className="hero-gradient pt-20 pb-32 px-4 text-center">
        <h1 className="font-sora text-4xl md:text-5xl font-black text-white mb-4">
          Frequently Asked <em className="text-gold not-italic">Questions</em>
        </h1>
        <p className="text-white/80 text-lg max-w-xl mx-auto">
          Everything you need to know about getting your International Driving Permit.
        </p>
      </section>

      <div className="max-w-3xl mx-auto px-4 -mt-16 pb-20 w-full">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="mb-10">
            <h2 className="font-sora font-black text-navy text-lg mb-4 border-b-2 border-blue pb-2">
              {category}
            </h2>
            <div className="space-y-3">
              {items.map((faq) => (
                <details
                  key={faq.id}
                  className="bg-white border border-border-custom rounded-2xl group"
                >
                  <summary className="px-6 py-4 font-bold text-navy cursor-pointer list-none flex items-center justify-between hover:text-blue transition-colors">
                    {faq.question}
                    <span className="text-blue group-open:rotate-180 transition-transform shrink-0 ml-4">▼</span>
                  </summary>
                  <div className="px-6 pb-5 text-muted text-sm leading-relaxed border-t border-border-custom pt-4">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}

        {faqs.length === 0 && (
          <div className="bg-white border border-border-custom rounded-2xl p-10 text-center text-muted">
            FAQs are loading...
          </div>
        )}

        {/* Still have questions CTA */}
        <div className="mt-12 bg-navy rounded-3xl p-8 text-center text-white">
          <div className="text-4xl mb-3">💬</div>
          <h3 className="font-sora font-black text-xl mb-2">Still have questions?</h3>
          <p className="text-white/70 text-sm mb-6">Our support team is available 24/7 on WhatsApp.</p>
          <a
            href="https://wa.me/66934531077"
            target="_blank"
            rel="noreferrer"
            className="inline-block bg-[#25D366] text-white font-black px-8 py-3 rounded-xl text-sm hover:bg-[#1ebe5d] transition-colors"
          >
            Chat on WhatsApp →
          </a>
        </div>
      </div>

      <Footer />
    </main>
  );
}
