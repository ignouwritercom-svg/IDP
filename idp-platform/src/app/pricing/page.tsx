"use client";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import Link from "next/link";
import { useEffect, useState } from "react";

const plans = [
  {
    name: "Digital IDP",
    icon: "📱",
    tagline: "Instant delivery to your email",
    prices: [
      { years: 1, price: 21 },
      { years: 2, price: 26 },
      { years: 3, price: 32 },
    ],
    features: [
      "✅ PDF booklet sent within 2–4 hours",
      "✅ QR verification link",
      "✅ Valid in 150+ countries",
      "✅ Accepted by most car rentals digitally",
      "❌ Not valid in countries requiring physical only",
    ],
    cta: "Apply — Digital",
    highlight: false,
  },
  {
    name: "NFC Smart Kit",
    icon: "📦",
    tagline: "Physical booklet + NFC card shipped",
    prices: [
      { years: 1, price: 32 },
      { years: 2, price: 37 },
      { years: 3, price: 42 },
    ],
    features: [
      "✅ Physical IDP booklet printed & shipped",
      "✅ NFC smart card (tap to verify)",
      "✅ Digital PDF copy included",
      "✅ Valid in ALL countries worldwide",
      "✅ 5–7 day tracked shipping",
    ],
    cta: "Apply — NFC Kit",
    highlight: true,
  },
];

const faqs = [
  { q: "How fast will I receive my IDP?", a: "Digital IDPs are emailed within 2–4 hours of document approval. Physical NFC Kits ship within 24 hours of approval and arrive in 5–7 working days." },
  { q: "What is your refund policy?", a: "We offer a 100% money-back guarantee. If your IDP is not accepted anywhere in the world, contact us for a full refund — no questions asked." },
  { q: "Can I upgrade from Digital to NFC Kit?", a: "Yes! Contact support within 7 days of purchase and we'll upgrade you by charging only the price difference." },
  { q: "Is the IDP valid immediately?", a: "Your IDP becomes valid once our team approves your documents (usually within a few hours). The PDF is emailed immediately upon approval." },
];

export default function PricingPage() {
  const [activePlans, setActivePlans] = useState(plans);

  useEffect(() => {
    fetch("/api/config/pricing")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.prices) {
          const updatedPlans = plans.map((plan) => {
            const productKey = plan.name === "Digital IDP" ? "DIGITAL" : "NFC_KIT";
            const newPrices = plan.prices.map((p) => ({
              ...p,
              price: data.prices[productKey][p.years as 1 | 2 | 3] || p.price,
            }));
            return { ...plan, prices: newPrices };
          });
          setActivePlans(updatedPlans);
        }
      })
      .catch((err) => console.error("Error loading dynamic prices:", err));
  }, []);

  return (
    <main className="flex-1 flex flex-col">
      <Header />

      {/* Hero */}
      <section className="hero-gradient pt-20 pb-32 px-4 text-center">
        <span className="glass-pill inline-flex px-4 py-1.5 rounded-full mb-6 text-white uppercase tracking-widest">
          Transparent Pricing
        </span>
        <h1 className="font-sora text-4xl md:text-5xl font-black text-white mb-4">
          Simple, Fair <em className="text-gold not-italic">Pricing</em>
        </h1>
        <p className="text-white/80 text-lg max-w-xl mx-auto">
          No hidden fees. No renewal subscriptions. Pay once, drive internationally.
        </p>
      </section>

      {/* Plans */}
      <div className="max-w-5xl mx-auto px-4 -mt-16 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          {activePlans.map((plan) => (
            <div
              key={plan.name}
              className={`bg-white rounded-3xl border-2 overflow-hidden shadow-xl ${
                plan.highlight ? "border-blue shadow-blue/10" : "border-border-custom"
              }`}
            >
              {plan.highlight && (
                <div className="bg-blue text-white text-center py-2 text-xs font-black uppercase tracking-widest">
                  ⭐ Most Popular
                </div>
              )}
              <div className="p-8">
                <div className="text-4xl mb-3">{plan.icon}</div>
                <h2 className="font-sora font-black text-navy text-2xl mb-1">{plan.name}</h2>
                <p className="text-muted text-sm mb-6">{plan.tagline}</p>

                {/* Pricing Table */}
                <div className="space-y-3 mb-8">
                  {plan.prices.map(({ years, price }) => (
                    <div
                      key={years}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                        years === 3 ? "bg-gold/10 border border-gold/30" : "bg-bg-custom"
                      }`}
                    >
                      <span className="font-bold text-text-custom">
                        {years} Year{years > 1 ? "s" : ""}
                        {years === 3 && (
                          <span className="ml-2 text-[10px] font-black bg-gold text-navy px-2 py-0.5 rounded-full">
                            Best Value
                          </span>
                        )}
                      </span>
                      <PriceDisplay usd={price} className="font-sora font-black text-xl text-navy" />
                    </div>
                  ))}
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-text-custom">{f}</li>
                  ))}
                </ul>

                <Link
                  href="/apply"
                  className={`block w-full text-center py-4 rounded-xl font-sora font-black text-base transition-all ${
                    plan.highlight
                      ? "bg-blue text-white hover:bg-navy"
                      : "bg-bg-custom text-navy border-2 border-navy hover:bg-navy hover:text-white"
                  }`}
                >
                  {plan.cta} →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Guarantee Banner */}
        <div className="mt-10 bg-green-50 border border-green-200 rounded-2xl p-6 flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="text-4xl shrink-0">🛡️</div>
          <div>
            <h3 className="font-sora font-black text-green-800 text-lg">100% Money-Back Guarantee</h3>
            <p className="text-green-700 text-sm mt-1">
              If your IDP is not accepted anywhere in the world for any reason, we refund you in full. No questions asked. We are that confident.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="section-heading text-center mb-10">Pricing FAQ</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="bg-white border border-border-custom rounded-2xl p-6">
                <h3 className="font-sora font-black text-navy mb-2">{faq.q}</h3>
                <p className="text-muted text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
