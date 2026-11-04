import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSeoMetadata, DEFAULT_METADATA } from "@/lib/seo";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCmsDataSafe } from "@/lib/cmsData";
import { CREDENTIALS_KEY, parseCredentials } from "@/lib/credentials";
import { CredentialsSection } from "@/components/about/CredentialsSection";
import { getAboutCustomHtml, CREDENTIALS_TOKEN } from "@/lib/pageHtml";
import { WebPageJsonLd, CustomStructuredData } from "@/components/JsonLd";
import {
  ShieldCheck,
  Zap,
  Lock,
  MessageSquare,
  Globe,
  Phone,
  Mail,
  Award,
  BookOpen,
  FileText,
  Users,
  CheckCircle2,
  ArrowRight,
  Info
} from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("about");
}

export default async function AboutPage() {
  let seo = null;
  try {
    seo = await prisma.seoMeta.findUnique({ where: { pageKey: "about" } });
  } catch { /* DB offline or missing env fallback */ }
  // Registrations & credentials block (edited in Admin → Site Edit → About Page)
  const cms = await getCmsDataSafe();
  const credentials = parseCredentials(cms[CREDENTIALS_KEY]);
  // Optional admin-written HTML that replaces the built-in layout (Admin → Site Edit → About Page)
  const customAbout = await getAboutCustomHtml();
  const stats = [
    { num: "189+", label: "Countries Recognised", icon: <Globe className="w-5 h-5 text-blue" /> },
    { num: "50K+", label: "IDPs Issued", icon: <Award className="w-5 h-5 text-blue" /> },
    { num: "8 min", label: "Avg. Application", icon: <Zap className="w-5 h-5 text-blue" /> },
    { num: "24/7", label: "Support Available", icon: <MessageSquare className="w-5 h-5 text-blue" /> }
  ];

  const values = [
    {
      icon: <Zap className="w-6 h-6 text-blue" />,
      title: "Speed & Convenience",
      desc: "We believe your IDP should arrive before you need to pack. Our streamlined online application and fast digital delivery means you receive your document within hours — not days."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-blue" />,
      title: "Reliability & Trust",
      desc: "Your IDP is only valuable if it is accepted. We ensure every document we provide meets the requirements of car rental agencies and road authorities in 189+ countries."
    },
    {
      icon: <Lock className="w-6 h-6 text-blue" />,
      title: "Security & Privacy",
      desc: "All applications are processed through SSL-secured, 256-bit encrypted systems. Your personal information is handled with the highest standards of data security and privacy."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-blue" />,
      title: "Exceptional Support",
      desc: "Travel does not stop at 5pm. Our 24/7 WhatsApp support team is available around the clock to assist with applications, queries and any concerns before or during your journey."
    },
    {
      icon: <Globe className="w-6 h-6 text-blue" />,
      title: "Global Accessibility",
      desc: "Our mission is rooted in the belief that language and documentation barriers should never prevent anyone from driving safely and legally in a foreign country."
    },
    {
      icon: <FileText className="w-6 h-6 text-blue" />,
      title: "Transparency",
      desc: "We operate with complete transparency — clear pricing, no hidden charges, and straightforward documentation. What you see is exactly what you receive."
    }
  ];

  const objectives = [
    {
      icon: <FileText className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "International Driving Permit (IDP) Assistance",
      desc: "We provide assistance services for obtaining International Driving Permits — including documentation support, preparation and processing of IDP applications, and multilingual translation of driving authorisation documents for international use."
    },
    {
      icon: <Globe className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "Global Driving Accessibility",
      desc: "We work to facilitate the translation of domestic driving authorisations into universally understood multilingual formats — enabling drivers to travel freely and safely across international borders with recognised documentation."
    },
    {
      icon: <BookOpen className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "Road Safety Education",
      desc: "We provide guidance on road safety, international traffic rules, and country-specific driving regulations — helping travellers understand the rules of the road before driving in an unfamiliar country."
    },
    {
      icon: <FileText className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "International Travel Documentation",
      desc: "We offer travel-related information and guidance on international documentation requirements — including advisory services for destination-specific driving requirements and documentation compliance for international road travel."
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "Verification & Facilitation",
      desc: "We provide verification and facilitation of driving documentation for international travel — including cross-border driving compliance guidance, consultancy services related to international driving requirements, and document processing support."
    },
    {
      icon: <Info className="w-5 h-5 text-blue shrink-0 mt-0.5" />,
      title: "Driving Education & Awareness",
      desc: "We educate travellers about safe international driving practices, conduct road safety awareness campaigns, and provide practical guidance on driving abroad — including vehicle categories, rental procedures, and destination-specific regulations."
    }
  ];

  const name = seo?.title || DEFAULT_METADATA.about.title;
  const description = seo?.description || DEFAULT_METADATA.about.description;

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      {seo?.structuredData ? (
        <CustomStructuredData data={seo.structuredData} />
      ) : (
        <WebPageJsonLd name={name} description={description} urlPath="/about" />
      )}
      <Header />

      <style dangerouslySetInnerHTML={{
        __html: `
          .dark-bg-pattern {
            background-color: #0033cc;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='M12 8v8m-4-4h8' stroke='rgba(255,255,255,0.08)' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
            background-size: 24px 24px;
          }
          .custom-shadow-glow {
            box-shadow: 0 0 30px -5px rgba(34, 197, 94, 0.4);
          }
        `
      }} />

      {customAbout.enabled ? (
        (() => {
          const [before, after] = customAbout.html.split(CREDENTIALS_TOKEN);
          return (
            <>
              <div data-custom-about dangerouslySetInnerHTML={{ __html: before }} />
              {after !== undefined ? (
                <>
                  <CredentialsSection data={credentials} />
                  <div data-custom-about dangerouslySetInnerHTML={{ __html: after }} />
                </>
              ) : (
                <CredentialsSection data={credentials} />
              )}
            </>
          );
        })()
      ) : (
        <>
      {/* Hero Section */}
      <section className="dark-bg-pattern text-white pt-24 pb-36 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-4xl mx-auto relative z-10 space-y-6">
          <div className="glass-pill inline-flex items-center gap-2.5 px-4.5 py-1.5 rounded-full mb-2 uppercase tracking-wider text-[11px] font-black text-white/90">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green bg-green-500"></span>
            </span>
            A Global IDP Assistance Organisation
          </div>
          
          <h1 className="font-sora text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight max-w-3xl mx-auto">
            Driving Your Global Journey with <span className="text-[#FFDE59]">Confidence</span>
          </h1>
          
          <p className="text-white/80 text-sm md:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed">
            Driving International Association is a private international organisation dedicated to making global driving accessibility a reality. We provide fast, reliable International Driving Permit (IDP) assistance and multilingual driving documentation services to travellers worldwide.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/apply"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] cursor-pointer w-full sm:w-auto"
            >
              Apply for IDP Online →
            </Link>
            <a
              href="https://wa.me/66934531077"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/60 hover:border-white hover:bg-white/10 text-white font-bold text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 cursor-pointer w-full sm:w-auto inline-flex items-center justify-center gap-2"
            >
              💬 WhatsApp: +66 934 531 077
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-y-3 gap-x-6 pt-8 text-xs text-white/70 font-semibold">
            <span className="flex items-center gap-1.5">✓ Instant Digital Delivery</span>
            <span className="flex items-center gap-1.5">🛡️ 100% Money-Back Guarantee</span>
            <span className="flex items-center gap-1.5">🔒 SSL Secure Checkout</span>
            <span className="flex items-center gap-1.5">💬 24/7 WhatsApp Support</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-14 bg-bg-custom rounded-t-[50%] md:rounded-t-[100%]" />
      </section>

      {/* Our Mission Section */}
      <section className="py-20 px-4 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 md:p-14 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Block */}
            <div className="space-y-5 lg:col-span-5">
              <span className="eyebrow-pill">OUR MISSION</span>
              <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
                Making Global Driving Accessible to <span className="text-blue">Everyone</span>
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                At Driving International Association, our mission is straightforward: to ensure that every traveller who needs to drive abroad can do so with complete confidence, legal clarity, and without administrative difficulty.
              </p>
            </div>

            {/* Right Block */}
            <div className="space-y-6 lg:col-span-7 text-slate-600 text-sm md:text-base leading-relaxed">
              <p>
                We believe that international mobility should be simple. Language barriers, unfamiliar documentation requirements, and complex rental counter procedures should never stand between a traveller and their destination. We exist to eliminate those barriers.
              </p>
              <p className="font-medium text-navy">
                Through our International Driving Permit (IDP) assistance services, we provide a globally recognised multilingual travel document that allows holders to drive and rent vehicles at all major international car rental agencies in 189+ countries — all through a fast, fully online application process.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Reach Statistics & Guarantee Section */}
      <section className="py-16 px-4 bg-slate-50 border-y border-slate-200/50">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="eyebrow-pill">OUR GLOBAL REACH</span>
            <h2 className="font-sora text-3xl font-black text-navy">Trusted Worldwide by Travellers</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2 shadow-sm">
                <div className="w-10 h-10 bg-blue/5 rounded-full flex items-center justify-center mx-auto mb-2">
                  {stat.icon}
                </div>
                <div className="font-sora text-3xl md:text-4xl font-black text-blue leading-none">
                  {stat.num}
                </div>
                <div className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Guarantee Card */}
          <div className="bg-blue/5 border border-blue/10 rounded-2xl p-6 max-w-3xl mx-auto flex flex-col md:flex-row items-center gap-4 text-center md:text-left justify-between">
            <div className="space-y-1">
              <h4 className="font-sora text-base font-black text-navy flex items-center justify-center md:justify-start gap-2">
                🛡️ Our Guarantee
              </h4>
              <p className="text-slate-600 text-xs md:text-sm">
                If your IDP is not accepted anywhere in the world, we offer a 100% full refund — no questions asked.
              </p>
              <p className="text-slate-400 text-[10px] md:text-xs">
                For more information, please see our <Link href="/legal-disclaimer" className="text-blue hover:underline font-semibold">legal section</Link>.
              </p>
            </div>
            <button
              disabled
              className="bg-navy/50 text-white/80 font-bold text-xs py-3 px-6 rounded-xl shrink-0 cursor-default select-none pointer-events-none"
            >
              Get Protected Now
            </button>
          </div>
        </div>
      </section>

      {/* Our Associations Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto space-y-8 text-center">
          <div className="space-y-3">
            <span className="eyebrow-pill">OUR ASSOCIATIONS</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              Two Global Associations. One Shared Purpose.
            </h2>
            <p className="text-slate-600 text-sm max-w-2xl mx-auto leading-relaxed">
              Our IDP services are delivered through a joint operational framework between two internationally active private associations, combining global reach with specialist expertise in driving documentation.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-[28px] p-8 md:p-10 shadow-sm relative overflow-hidden text-left hover:border-blue/30 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-12 h-12 bg-blue/10 rounded-2xl flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-blue" />
              </div>
              <div className="space-y-4">
                <h3 className="font-sora text-xl font-black text-navy">🤝 Joint Operational Framework</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Driving International Association and Conduccion International Association operate under a collaborative joint framework. Together, we combine our respective expertise in global driving documentation, road safety, and international travel assistance to deliver the most comprehensive and widely recognised IDP service available to travellers worldwide. Our shared goal: making international driving simple, fast, and accessible for every traveller.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Stand For Section */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50">
        <div className="max-w-6xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="eyebrow-pill">OUR VALUES</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy">What We Stand For</h2>
            <p className="text-slate-500 text-sm">
              Every aspect of our service is guided by a core set of principles that put travellers first.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((val, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-blue/30 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-blue/8 rounded-xl flex items-center justify-center mb-5">
                    {val.icon}
                  </div>
                  <h3 className="font-sora text-base font-black text-navy mb-2">{val.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{val.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Services & Objectives Section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="eyebrow-pill">OUR SERVICES & OBJECTIVES</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy">
              What Driving International Association Does
            </h2>
            <p className="text-slate-500 text-sm">
              Our organisation pursues a clear set of objectives centred on global driving accessibility, road safety, and international travel documentation assistance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {objectives.map((obj, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex gap-4">
                <div className="w-9 h-9 bg-blue/5 rounded-lg flex items-center justify-center shrink-0">
                  {obj.icon}
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-sora text-sm font-black text-navy leading-snug">{obj.title}</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">{obj.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 bg-slate-50 border-t border-slate-200/50">
        <div className="max-w-5xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="eyebrow-pill">GET IN TOUCH</span>
            <h2 className="font-sora text-3xl font-black text-navy">Contact Driving International Association</h2>
            <p className="text-slate-500 text-sm">
              Our team is available 24/7 to assist with IDP applications, queries, and any questions about international driving documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* WhatsApp Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 hover:border-green transition-all shadow-sm">
              <div className="w-12 h-12 bg-green/10 text-green rounded-2xl flex items-center justify-center mx-auto">
                <Phone className="w-6 h-6 text-[#22c55e]" />
              </div>
              <h3 className="font-sora text-lg font-black text-navy">WhatsApp Support (24/7)</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Available around the clock for IDP applications, order updates, and travel document queries.
              </p>
              <a
                href="https://wa.me/66934531077"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-green hover:bg-green-600 text-slate-950 font-extrabold text-xs py-3 px-6 rounded-xl transition-all"
              >
                +66 934 531 077
              </a>
            </div>

            {/* Email Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 hover:border-blue/30 transition-all shadow-sm">
              <div className="w-12 h-12 bg-blue/10 text-blue rounded-2xl flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6 text-blue" />
              </div>
              <h3 className="font-sora text-lg font-black text-navy">Email Support</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                For IDP enquiries, application support, refund requests, and general questions.
              </p>
              <a
                href="mailto:info@drivinginternationalassociation.com"
                className="block w-full bg-navy hover:bg-slate-950 text-white font-extrabold text-[11px] sm:text-xs py-3 px-2 rounded-xl transition-all truncate"
                title="info@drivinginternationalassociation.com"
              >
                info@drivinginternationalassociation.com
              </a>
            </div>

            {/* Online Portal Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 hover:border-blue/30 transition-all shadow-sm">
              <div className="w-12 h-12 bg-blue/10 text-blue rounded-2xl flex items-center justify-center mx-auto">
                <Globe className="w-6 h-6 text-blue" />
              </div>
              <h3 className="font-sora text-lg font-black text-navy">Online Portal</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Apply for your International Driving Permit, track your application, and download your IDP.
              </p>
              <Link
                href="/apply"
                className="inline-block bg-blue hover:bg-navy text-white font-extrabold text-xs py-3 px-6 rounded-xl transition-all"
              >
                Apply for IDP Online →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Registrations & credentials (admin-editable) */}
      <CredentialsSection data={credentials} />

      {/* Pre-Footer CTA */}
      <section className="dark-bg-pattern text-white py-20 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_80%)] pointer-events-none" />
        
        <div className="max-w-3xl mx-auto relative z-10 space-y-6">
          <h2 className="font-sora text-3xl md:text-4xl lg:text-5xl font-black leading-tight">
            Ready to Drive Abroad with <span className="text-[#FFDE59]">Confidence</span>?
          </h2>
          <p className="text-white/80 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Apply for your International Driving Permit online today. Fast delivery, recognised in 189+ countries, and backed by our 100% money-back guarantee.
          </p>
          <div className="pt-2">
            <Link
              href="/apply"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] inline-block cursor-pointer"
            >
              Apply for IDP Now →
            </Link>
          </div>
        </div>
      </section>

        </>
      )}

      <Footer />
    </main>
  );
}
