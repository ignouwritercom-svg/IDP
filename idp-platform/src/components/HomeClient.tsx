"use client";

import React, { useState, lazy, Suspense, useMemo } from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { useCMS } from "@/components/CMSProvider";
import { AlertTriangle } from "lucide-react";
import dynamic from "next/dynamic";
import { DEFAULT_HOME_FAQS, type HomeFaq } from "@/lib/homeFaqs";

const ThreeStepProcess = dynamic(() => import("./home/ThreeStepProcess").then(m => m.ThreeStepProcess), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const FormatOptions = dynamic(() => import("./home/FormatOptions").then(m => m.FormatOptions), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const WhyChooseUs = dynamic(() => import("./home/WhyChooseUs").then(m => m.WhyChooseUs), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const PricingMatrix = dynamic(() => import("./home/PricingMatrix").then(m => m.PricingMatrix), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const CountryGuide = dynamic(() => import("./home/CountryGuide").then(m => m.CountryGuide), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const Testimonials = dynamic(() => import("./home/Testimonials").then(m => m.Testimonials), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const FaqAccordion = dynamic(() => import("@/components/FaqAccordion").then(m => m.FaqAccordion), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

const PreFooterCta = dynamic(() => import("./home/PreFooterCta").then(m => m.PreFooterCta), {
  ssr: true,
  loading: () => <div className="h-96 bg-slate-50 animate-pulse rounded-[32px] my-8" />
});

// Lazy-load heavy modals — only load JS when opened
const PartnerModal = lazy(() =>
  import("@/components/PartnerModal").then((m) => ({ default: m.PartnerModal }))
);

export function HomeClient({ faqs = DEFAULT_HOME_FAQS }: { faqs?: HomeFaq[] }) {
  const { t } = useTranslation();
  const { getCmsText } = useCMS();
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);

  // Custom Sections
  const customSectionsRaw = getCmsText("site_edit:home:custom_sections", "[]");
  const customSections = useMemo(() => {
    try {
      const parsed = JSON.parse(customSectionsRaw);
      return Array.isArray(parsed) ? parsed.filter((sec: any) => sec && sec.enabled !== false) : [];
    } catch {
      return [];
    }
  }, [customSectionsRaw]);

  // Section Toggles
  const showHero = getCmsText("site_edit:home:show_hero", "true") !== "false";
  const showPartners = getCmsText("site_edit:home:show_partners", "true") !== "false";
  const showStats = getCmsText("site_edit:home:show_stats", "true") !== "false";
  const showWhatIs = getCmsText("site_edit:home:show_whatis", "true") !== "false";
  const showSteps = getCmsText("site_edit:home:show_steps", "true") !== "false";
  const showFormats = getCmsText("site_edit:home:show_formats", "true") !== "false";
  const showWhyUs = getCmsText("site_edit:home:show_whyus", "true") !== "false";
  const showPricing = getCmsText("site_edit:home:show_pricing", "true") !== "false";
  const showCountry = getCmsText("site_edit:home:show_country", "true") !== "false";
  const showTestimonials = getCmsText("site_edit:home:show_testimonials", "true") !== "false";
  const showFaqs = getCmsText("site_edit:home:show_faqs", "true") !== "false";
  const showPreFooter = getCmsText("site_edit:home:show_prefooter", "true") !== "false";

  const stats = [
    {
      num: getCmsText("site_edit:home:stat_1_num", "189+"),
      label: getCmsText("site_edit:home:stat_1_label", t("stats.countries") || "Countries Recognised")
    },
    {
      num: getCmsText("site_edit:home:stat_2_num", "50K+"),
      label: getCmsText("site_edit:home:stat_2_label", t("stats.idps") || "IDP Applications Processed")
    },
    {
      num: getCmsText("site_edit:home:stat_3_num", "8min"),
      label: getCmsText("site_edit:home:stat_3_label", t("stats.time") || "Average Application Time")
    },
    {
      num: getCmsText("site_edit:home:stat_4_num", "3yr"),
      label: getCmsText("site_edit:home:stat_4_label", t("stats.validity") || "Maximum IDP Validity")
    }
  ];

  return (
    <>
      {/* SECTION 2: Premium Hero Banner */}
      {showHero && (
        <section className="dark-bg-pattern text-white pt-24 pb-36 px-4 text-center relative overflow-hidden">
          <div className="hero-blur-blob absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-4xl mx-auto relative z-10 space-y-6">
            <div className="glass-pill inline-flex items-center gap-2.5 px-4.5 py-1.5 rounded-full mb-2 uppercase tracking-wider text-[11px] font-black text-white/90">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              {getCmsText("site_edit:home:hero_eyebrow", t("hero.badge") || "Recognised in 189+ Countries · All Major Car Rental Agencies Accepted")}
            </div>

            <h1 className="font-sora text-4xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight max-w-3xl mx-auto">
              {getCmsText("site_edit:home:hero_title", t("hero.headline") || "Get Your International Driving Permit in Minutes")}
            </h1>

            <p className="text-white/80 text-sm md:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed">
              {getCmsText("site_edit:home:hero_subtitle", t("hero.subtext") || "Driving International Association provides a globally recognised International Driving Permit (IDP) — the essential multilingual travel document you need to drive abroad and rent vehicles at international car rental counters worldwide.")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/apply"
                className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] cursor-pointer w-full sm:w-auto"
              >
                {getCmsText("site_edit:home:hero_btn_primary", t("hero.cta_primary") || "Apply for IDP Online →")}
              </Link>
              <a
                href="#what-is-idp"
                className="border border-white/60 hover:border-white hover:bg-white/10 text-white font-bold text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 cursor-pointer w-full sm:w-auto"
              >
                {getCmsText("site_edit:home:hero_btn_secondary", t("hero.cta_secondary") || "What is an IDP?")}
              </a>
              <button
                onClick={() => setIsPartnerOpen(true)}
                className="border border-white/40 hover:border-white hover:bg-white/10 text-white font-bold text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 cursor-pointer w-full sm:w-auto"
              >
                {getCmsText("site_edit:home:hero_btn_partner", "Apply as Partner 🤝")}
              </button>
            </div>

            {/* Quick-Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-y-3 gap-x-6 pt-8 text-xs text-white/70 font-semibold">
              <span className="flex items-center gap-1.5">{getCmsText("site_edit:home:trust_badge_1", "✓ Instant Digital Delivery")}</span>
              <span className="flex items-center gap-1.5">{getCmsText("site_edit:home:trust_badge_2", "🛡️ 100% Money-Back Guarantee")}</span>
              <span className="flex items-center gap-1.5">{getCmsText("site_edit:home:trust_badge_3", "🔒 Secure Application")}</span>
              <span className="flex items-center gap-1.5">{getCmsText("site_edit:home:trust_badge_4", "💬 24/7 WhatsApp Support")}</span>
            </div>

            {/* Warning Banner */}
            <div className="bg-amber-500/10 border border-amber-500/20 max-w-xl mx-auto rounded-xl p-3 text-[11px] md:text-xs text-amber-300 flex items-center justify-center gap-2 mt-8">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{getCmsText("site_edit:home:hero_warning_text", "The IDP is a supplementary translation document and must be carried alongside your valid domestic driving license at all times.")}</span>
            </div>
          </div>

          {/* Curved bottom edge separator */}
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-bg-custom rounded-t-[50%] md:rounded-t-[100%]" />
        </section>
      )}

      {/* SECTION 3: Rental Partners Logo Band */}
      {showPartners && (
        <section className="-mt-1 bg-[#001A66] py-8 px-4 text-center">
          <div className="max-w-5xl mx-auto">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-extrabold mb-5">
              {getCmsText("site_edit:home:partners_header", "INTERNATIONAL DRIVING PERMIT ACCEPTED AT ALL MAJOR CAR RENTAL COMPANIES WORLDWIDE")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
              <span className="bg-[#006e44] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_1", "Enterprise")}
              </span>
              <span className="bg-[#ffcc00] text-black font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_2", "HERTZ")}
              </span>
              <span className="bg-[#d71920] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_3", "Avis")}
              </span>
              <span className="bg-[#002f6c] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_4", "Budget")}
              </span>
              <span className="bg-[#ff5a00] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_5", "SIXT")}
              </span>
              <span className="bg-[#252525] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
                {getCmsText("site_edit:home:partner_6", "Europcar")}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: Core Statistics Banner */}
      {showStats && (
        <section className="py-14 px-4 bg-[#f0f4ff] border-b border-slate-200/50">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center space-y-1">
                <div className="font-sora text-3xl md:text-4xl font-black text-[#0033cc] leading-none">
                  {stat.num}
                </div>
                <div className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wide">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5: "What is an IDP?" Showcase Card */}
      {showWhatIs && (
        <section id="what-is-idp" className="py-20 px-4 scroll-mt-20">
          <div className="max-w-6xl mx-auto">
            <div className="bg-[#0033cc] text-white rounded-[32px] p-8 md:p-14 shadow-2xl relative overflow-hidden flex flex-col gap-8">
              <div className="hero-blur-blob absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Title & Paragraphs */}
              <div className="space-y-6">
                <h2 className="font-sora text-2xl md:text-4xl font-black leading-tight text-white">
                  <span className="text-[#FFDE59]">{getCmsText("site_edit:home:whatis_title1", "What is an ")}</span>
                  <span className="text-[#FFDE59]">{getCmsText("site_edit:home:whatis_title2", "International Driving Permit (IDP)?")}</span>
                </h2>

                <div className="space-y-4 text-white/90 text-sm md:text-base max-w-4xl leading-relaxed">
                  <p>{getCmsText("site_edit:home:whatis_p1", "An International Driving Permit (IDP) is a standardised multilingual translation document that presents the information from your existing domestic driving authorisation in multiple languages. When you travel abroad, car rental companies and road authorities can understand your entitlement to drive without needing to read your home country's script or language.")}</p>
                  <p>{getCmsText("site_edit:home:whatis_p2", "The IDP does not replace your domestic driving authorisation. Both documents must be carried together at all times when driving abroad. Together, they allow you to legally drive and rent vehicles in 189+ countries worldwide.")}</p>
                </div>
              </div>

              {/* 2x2 Grid of cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    emoji: "🚗",
                    title: getCmsText("site_edit:home:whatis_card1_title", "Why Rental Agencies Need It:"),
                    desc: getCmsText("site_edit:home:whatis_card1_desc", "All major international car rental companies — including Hertz, Avis, Enterprise, SIXT and Budget — require an IDP for foreign drivers. Without one, your rental may be refused at the counter even with a confirmed booking.")
                  },
                  {
                    emoji: "🌏",
                    title: getCmsText("site_edit:home:whatis_card2_title", "Where It's Recognised:"),
                    desc: getCmsText("site_edit:home:whatis_card2_desc", "Our IDP is recognised by rental agencies and road authorities in 189+ countries including UAE, Thailand, USA, UK, Germany, Australia, Malaysia, Indonesia, and across Europe and Southeast Asia.")
                  },
                  {
                    emoji: "⚡",
                    title: getCmsText("site_edit:home:whatis_card3_title", "How Fast You Receive It:"),
                    desc: getCmsText("site_edit:home:whatis_card3_desc", "Your Digital IDP arrives by email within 2–4 hours. The physical NFC Smart Kit digital copy is sent instantly, with the physical booklet and card dispatched within 7–15 working days by courier.")
                  },
                  {
                    emoji: "🛡️",
                    title: getCmsText("site_edit:home:whatis_card4_title", "Guaranteed or Refunded:"),
                    desc: getCmsText("site_edit:home:whatis_card4_desc", "We offer a 100% money-back guarantee. If your International Driving Permit is not accepted at any car rental agency or road authority anywhere in the world, you may be eligible for a refund. Please review our Terms & Conditions and Refund Policy carefully, or contact our support team for assistance regarding your refund request..")
                  }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-2 bg-[#001f80]/30 border border-white/10 rounded-2xl p-6.5 hover:border-white/20 transition-all">
                    <h4 className="font-sora text-sm md:text-base font-black text-[#FFDE59] flex items-center gap-2">
                      <span>{item.emoji}</span>
                      <span>{item.title}</span>
                    </h4>
                    <p className="text-white/90 text-xs md:text-sm leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: Simple 3-Step Process */}
      {showSteps && <ThreeStepProcess />}

      {/* SECTION 7: IDP Format Options */}
      {showFormats && <FormatOptions />}

      {/* SECTION 8: "Why Choose Us" Trust Grid */}
      {showWhyUs && <WhyChooseUs />}

      {/* SECTION 9: Simple, Transparent IDP Pricing Matrix */}
      {showPricing && <PricingMatrix />}

      {/* SECTION 10: "Where Your IDP is Recognised" Country Guide */}
      {showCountry && <CountryGuide />}

      {/* SECTION 11: traveler Testimonials */}
      {showTestimonials && <Testimonials />}

      {/* SECTION 11.5: Custom Dynamic Sections */}
      {customSections.length > 0 &&
        customSections.map((sec: any, idx: number) => {
          const themeClass =
            sec.theme === "dark"
              ? "dark-bg-pattern text-white py-20 px-4"
              : sec.theme === "blue"
              ? "bg-[#0033cc] text-white py-20 px-4"
              : sec.theme === "gray"
              ? "bg-white border-y border-slate-200 py-20 px-4 text-navy"
              : "bg-slate-50 border-y border-slate-200/50 py-20 px-4 text-navy";

          const titleColor =
            sec.theme === "dark" || sec.theme === "blue" ? "text-white" : "text-navy";
          const subtitleColor =
            sec.theme === "dark" || sec.theme === "blue" ? "text-white/80" : "text-slate-500";
          const bodyColor =
            sec.theme === "dark" || sec.theme === "blue" ? "text-white/90" : "text-slate-600";

          return (
            <section key={sec.id || idx} className={`${themeClass} w-full relative overflow-hidden`}>
              <div className="max-w-5xl mx-auto text-center space-y-6">
                {sec.eyebrow && (
                  <span className="eyebrow-pill inline-block">
                    {sec.eyebrow}
                  </span>
                )}

                {sec.title && (
                  <h2 className={`font-sora text-3xl md:text-4xl font-black ${titleColor} max-w-3xl mx-auto leading-tight`}>
                    {sec.title}
                  </h2>
                )}

                {sec.subtitle && (
                  <p className={`text-sm md:text-base ${subtitleColor} max-w-2xl mx-auto leading-relaxed`}>
                    {sec.subtitle}
                  </p>
                )}

                {sec.content && (
                  <div className={`text-xs md:text-sm ${bodyColor} max-w-3xl mx-auto leading-relaxed whitespace-pre-line bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl p-6`}>
                    {sec.content}
                  </div>
                )}

                {sec.btnText && (
                  <div className="pt-4">
                    <Link
                      href={sec.btnUrl || "/apply"}
                      className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4 px-9 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] inline-block cursor-pointer"
                    >
                      {sec.btnText}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}

      {/* SECTION 12: Accordion FAQs */}
      {showFaqs && faqs.length > 0 && (
        <section className="py-20 px-4 bg-slate-50 border-t border-slate-200/50 w-full">
          <div className="max-w-4xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
              <span className="eyebrow-pill">
                {getCmsText("site_edit:home:faq_eyebrow", "GOT QUESTIONS?")}
              </span>
              <h2 className="font-sora text-3xl font-black text-navy">
                {getCmsText("site_edit:home:faq_title", "International Driving Permit FAQs")}
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                {getCmsText("site_edit:home:faq_subtitle", "Find answers to the most common queries regarding IDP validity, rental counter rules, and local regulations.")}
              </p>
            </div>

            <FaqAccordion faqs={faqs} />
          </div>
        </section>
      )}

      {/* SECTION 13: Pre-Footer CTA Banner */}
      {showPreFooter && <PreFooterCta />}

      <Suspense fallback={null}>
        {isPartnerOpen && (
          <PartnerModal isOpen={isPartnerOpen} onClose={() => setIsPartnerOpen(false)} />
        )}
      </Suspense>
    </>
  );
}
