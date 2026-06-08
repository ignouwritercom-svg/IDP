"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import { FaqAccordion } from "@/components/FaqAccordion";
import { useCartStore } from "@/store/cartStore";
import { BASE_PRICES } from "@/config/pricing";
import { useTranslation } from "@/hooks/useTranslation";
import {
  ShieldCheck,
  Zap,
  Lock,
  MessageSquare,
  Globe,
  Award,
  CheckCircle2,
  ArrowRight,
  Star,
  AlertTriangle,
  Smartphone,
  Package,
  Check,
  Sparkles,
  ChevronRight
} from "lucide-react";

export default function ApplyNowPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setProduct, setValidity, setAmounts } = useCartStore();

  const [prices, setPrices] = useState({
    DIGITAL: { 1: 21, 2: 26, 3: 32 },
    NFC_KIT: { 1: 32, 2: 37, 3: 42 },
  });

  useEffect(() => {
    fetch("/api/config/pricing")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.prices) {
          setPrices(data.prices);
        }
      })
      .catch((err) => console.error("Error loading dynamic prices:", err));
  }, []);

  // Interactive selection state
  const [selectedValidity, setSelectedValidity] = useState<1 | 2 | 3>(1); // 1 Year default

  const handleSelectPlan = (productType: "DIGITAL" | "NFC_KIT") => {
    const basePrice = prices[productType][selectedValidity];
    setProduct(productType);
    setValidity(selectedValidity);
    setAmounts(basePrice, basePrice, "USD");
    router.push("/apply");
  };

  const stats = [
    { num: "50,000+", label: "IDPs Issued" },
    { num: "150+", label: "Countries Valid" },
    { num: "5 Min", label: "Apply Time" },
    { num: "4.9 ★", label: "Rating" },
    { num: "100%", label: "Money-Back" }
  ];

  const steps = [
    {
      num: "1",
      emoji: "📝",
      title: "Fill Application",
      desc: "Complete your form online from any device — takes under 5 minutes."
    },
    {
      num: "2",
      emoji: "📷",
      title: "Upload Documents",
      desc: "Upload your domestic driving license (front & back) + a passport-size photo."
    },
    {
      num: "3",
      emoji: "⚡",
      title: "Get Digital IDP",
      desc: "Digital IDP delivered to your email instantly — ready to use in minutes."
    },
    {
      num: "4",
      emoji: "📦",
      title: "NFC Kit Delivered",
      desc: "Smart card + booklet home delivery in 5–7 working days with worldwide tracking."
    }
  ];

  const reviews = [
    {
      initials: "RS",
      name: "Rahul S.",
      country: "India · Dubai Trip",
      flag: "🇮🇳",
      text: "Got my IDP in minutes before my Dubai trip. NFC tap at Hertz — approved instantly. No paperwork delays!"
    },
    {
      initials: "JT",
      name: "James T.",
      country: "Australia · USA Road Trip",
      flag: "🇦🇺",
      text: "Applied from Sydney, got my IDP before landing in LA. Hertz accepted it instantly. Route 66 — done!"
    },
    {
      initials: "PS",
      name: "Priya S.",
      country: "India · Thailand",
      flag: "🇮🇳",
      text: "Phuket rental scanned the QR code — approved in seconds. The NFC Smart Kit is a game changer!"
    },
    {
      initials: "MK",
      name: "Maria K.",
      country: "Germany · Spain Trip",
      flag: "🇩🇪",
      text: "Ordered the physical kit before flying to Madrid. DIA IDP accepted perfectly. European road trips sorted!"
    },
    {
      initials: "AM",
      name: "Amit M.",
      country: "India · USA",
      flag: "🇮🇳",
      text: "Route 66 road trip with DIA IDP. Hertz — zero questions. The NFC card felt premium quality!"
    }
  ];

  const destinations = [
    { code: "TH", name: "Thailand", slug: "idp-thailand", flag: "🇹🇭" },
    { code: "ID", name: "Indonesia", slug: "idp-indonesia", flag: "🇮🇩" },
    { code: "MY", name: "Malaysia", slug: "idp-malaysia", flag: "🇲🇾" },
    { code: "SG", name: "Singapore", slug: "idp-singapore", flag: "🇸🇬" },
    { code: "VN", name: "Vietnam", slug: "idp-vietnam", flag: "🇻🇳" },
    { code: "PH", name: "Philippines", slug: "idp-philippines", flag: "🇵🇭" },
    { code: "KH", name: "Cambodia", slug: "idp-cambodia", flag: "🇰🇭" },
    { code: "BN", name: "Brunei", slug: "idp-brunei", flag: "🇧🇳" }
  ];

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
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

      {/* Hero Section */}
      <section className="dark-bg-pattern text-white pt-20 pb-28 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-4xl mx-auto relative z-10 space-y-6">
          <div className="glass-pill inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full mb-2 uppercase tracking-wider text-[11px] font-black text-white/90">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            ⚡ 127 people applied in the last 24 hours
          </div>
          
          <h1 className="font-sora text-3xl md:text-5xl lg:text-6xl font-black leading-tight tracking-tight max-w-3xl mx-auto">
            Your License Isn&apos;t Enough.<br />
            <span className="text-[#FFDE59]">Drive Legally in 150+ Countries.</span>
          </h1>
          
          <div className="bg-amber-500/10 border border-amber-500/20 max-w-2xl mx-auto rounded-xl p-3 text-xs text-amber-300 flex items-center justify-center gap-2">
            <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-amber-400" />
            <span>Must be used alongside your original domestic driving license · For International Travel Only</span>
          </div>

          <div className="max-w-2xl mx-auto py-2">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs md:text-sm font-semibold max-w-xl mx-auto">
              <li className="flex items-center gap-2">
                <span className="bg-green text-slate-950 font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px]">✓</span>
                <span>Instant Digital IDP in minutes</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-base shrink-0">📱</span>
                <span>NFC Smart Card (Verify Instantly)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-base shrink-0">🔍</span>
                <span>Live QR Code Database Lookup</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="bg-green text-slate-950 font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px]">✓</span>
                <span>No tedious office visits required</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center gap-4 pt-4">
            <a
              href="#plans"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4 px-8 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] cursor-pointer w-full sm:w-auto"
            >
              ⚡ GET SMART IDP IN 5 MINUTES
            </a>
            <p className="text-white/70 text-xs font-bold">
              100% Money-Back Guarantee · Instant digital delivery · NFC Kit home delivery
            </p>
            <p className="text-white/80 text-xs">
              Plans from <strong className="text-[#FFDE59] font-black"><PriceDisplay usd={prices.DIGITAL[1]} />/year</strong>
            </p>
          </div>

          {/* Core Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-10 max-w-3xl mx-auto">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="font-sora text-xl md:text-2xl font-black text-[#FFDE59]">{stat.num}</div>
                <div className="text-[10px] md:text-xs font-bold text-white/60 mt-1 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Curved bottom separator */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-bg-custom rounded-t-[50%] md:rounded-t-[100%]" />
      </section>

      {/* Logos Strip */}
      <section className="-mt-1 bg-[#001A66] py-6 px-4 text-center">
        <div className="max-w-5xl mx-auto">
          <p className="text-[10px] uppercase tracking-[0.25em] text-white/60 font-black mb-4">
            ACCEPTED AT ALL MAJOR CAR RENTAL COMPANIES WORLDWIDE
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            {[
              { name: "Enterprise", bg: "#006e44", fg: "#fff" },
              { name: "HERTZ", bg: "#ffcc00", fg: "#000" },
              { name: "Avis", bg: "#d71920", fg: "#fff" },
              { name: "Budget", bg: "#002f6c", fg: "#fff" },
              { name: "SIXT", bg: "#ff5a00", fg: "#fff" },
              { name: "National", bg: "#222222", fg: "#fff" },
              { name: "Thrifty", bg: "#003087", fg: "#fff" },
              { name: "Europcar", bg: "#0d6a38", fg: "#fff" }
            ].map((logo, idx) => (
              <span
                key={idx}
                className="font-sora font-black text-xs md:text-sm px-4.5 py-1.5 rounded-md tracking-wider shadow-sm"
                style={{ backgroundColor: logo.bg, color: logo.fg }}
              >
                {logo.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="eyebrow-pill">SIMPLE PROCESS</span>
          <h2 className="font-sora text-3xl font-black text-navy">How It Works</h2>
          <p className="text-slate-500 text-sm">Apply online in minutes — drive confidently anywhere in the world</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 relative shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center">
              <div className="absolute top-4 left-4 w-7 h-7 bg-blue/10 text-blue font-bold rounded-full flex items-center justify-center text-xs">
                {s.num}
              </div>
              <div className="text-4xl mb-4 mt-2">{s.emoji}</div>
              <h3 className="font-sora text-base font-black text-navy mb-2">{s.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* NFC Smart IDP Showcase */}
      <section className="py-20 px-4 bg-[#f0f4ff] border-y border-slate-200/50 w-full">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="eyebrow-pill">WHAT YOU GET</span>
            <h2 className="font-sora text-3xl font-black text-navy">Your Complete NFC Smart IDP Kit</h2>
            <p className="text-slate-500 text-sm">High-tech · Fraud-proof · Verified in multiple languages · Accepted in 150+ countries</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                emoji: "📱",
                title: "NFC Smart Card",
                desc: "Equipped with a secure microchip. Tap against any modern smartphone to instantly pull up verified identity credentials."
              },
              {
                emoji: "🔍",
                title: "Live QR Verify",
                desc: "Includes secure back-side QR code. Police and rental agents scan to see real-time verification status on the official registry."
              },
              {
                emoji: "📖",
                title: "Multiple Languages",
                desc: "Multi-page translation booklet complying with international standard templates. Translates details to 10+ major languages."
              },
              {
                emoji: "🎁",
                title: "Premium Travel Kit",
                desc: "High-quality protective wallet holder, instructions checklist, and global road guide kit shipped together in 5-7 days."
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 shadow-sm hover:border-blue/30 transition-all flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-[#0033cc]/8 rounded-xl flex items-center justify-center mb-4 text-xl">
                    {item.emoji}
                  </div>
                  <h3 className="font-sora text-base font-black text-navy mb-2">{item.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#0033cc] text-white rounded-3xl p-6.5 max-w-2xl mx-auto mt-10 text-xs flex items-start gap-3 border border-blue-500/20 shadow-lg">
            <span className="text-xl shrink-0">⚠️</span>
            <p className="leading-relaxed">
              <strong>Crucial Translation Warning:</strong> This is a translation-based supplementary document. An IDP does not replace your physical home country driving license. Both documents must be carried concurrently for international travel.
            </p>
          </div>
        </div>
      </section>

      {/* Plan Selection Section */}
      <section id="plans" className="py-20 px-4 max-w-6xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
          <span className="eyebrow-pill">PLANS &amp; PRICING</span>
          <h2 className="font-sora text-3xl md:text-4xl font-black text-navy">Choose Your Plan</h2>
          <p className="text-slate-500 text-sm">
            100% Money-Back Guarantee — Not accepted anywhere? Full refund. No questions asked.
          </p>

          {/* Interactive Validity Selector */}
          <div className="inline-flex bg-slate-100 p-1.5 rounded-full border border-slate-200 mt-4 notranslate">
            {([1, 2, 3] as const).map((yr) => (
              <button
                key={yr}
                onClick={() => setSelectedValidity(yr)}
                className={`px-5 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                  selectedValidity === yr
                    ? "bg-[#0033cc] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {yr} Year{yr > 1 ? "s" : ""}
                {yr === 3 && " ⭐ Best Value"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          
          {/* DIGITAL ONLY PLAN */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-between hover:border-blue/30 shadow-sm transition-all relative">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue/10 rounded-2xl flex items-center justify-center text-2xl">📱</div>
                <div>
                  <h3 className="font-sora text-lg font-black text-navy">Digital IDP</h3>
                  <p className="text-slate-400 text-xs font-bold">Instant access — perfect for last-minute travel</p>
                </div>
              </div>

              <div className="py-2 border-y border-slate-100 flex items-baseline gap-2">
                <span className="font-sora text-3xl font-black text-navy">
                  <PriceDisplay usd={prices.DIGITAL[selectedValidity]} />
                </span>
                <span className="text-slate-400 text-xs font-bold">/ plan ({selectedValidity} year{selectedValidity > 1 ? "s" : ""})</span>
              </div>

              <div className="bg-amber-500/10 text-amber-800 rounded-xl p-3 text-[11px] font-bold">
                💡 When unsure, always choose the NFC Smart Kit — physical permits are legally required in UAE, USA, Spain, Thailand.
              </div>

              <ul className="space-y-3.5 text-xs">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue shrink-0" />
                  <span>Instant Email Delivery in PDF</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue shrink-0" />
                  <span>Accepted in 120+ countries</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue shrink-0" />
                  <span>Multiple Language translation</span>
                </li>
                <li className="flex items-center gap-2 text-slate-400">
                  <span className="text-amber-600 font-bold shrink-0">⚠️</span>
                  <span>Not valid alone in UAE, USA, Thailand, Spain</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan("DIGITAL")}
              className="mt-8 w-full bg-blue hover:bg-navy text-white font-black text-sm py-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Apply for Digital IDP <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* NFC SMART KIT PLAN */}
          <div className="bg-white border-2 border-green/30 rounded-3xl p-8 flex flex-col justify-between hover:border-green shadow-md transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-green text-slate-950 font-black text-[9px] uppercase tracking-wider py-1 px-4.5 rounded-bl-xl">
              ⭐ Recommended — Works Everywhere
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green/10 rounded-2xl flex items-center justify-center text-2xl">📦</div>
                <div>
                  <h3 className="font-sora text-lg font-black text-navy">NFC Smart Kit</h3>
                  <p className="text-slate-400 text-xs font-bold">Physical NFC Card + QR Booklet · Valid in ALL countries</p>
                </div>
              </div>

              <div className="py-2 border-y border-slate-100 flex items-baseline gap-2 flex-wrap">
                <span className="text-slate-400 text-xs line-through font-bold">
                  <PriceDisplay usd={prices.NFC_KIT[selectedValidity] + 13} />
                </span>
                <span className="font-sora text-3xl font-black text-navy">
                  <PriceDisplay usd={prices.NFC_KIT[selectedValidity]} />
                </span>
                <span className="text-slate-400 text-xs font-bold">/ plan ({selectedValidity} year{selectedValidity > 1 ? "s" : ""})</span>
                <span className="text-green text-[10px] font-black bg-green/10 px-2 py-0.5 rounded-full">
                  Save <PriceDisplay usd={13} /> today
                </span>
              </div>

              <div className="bg-green-500/10 text-green-800 rounded-xl p-3 text-[11px] font-bold">
                💡 Physical booklet &amp; card shipped globally with tracking. Includes free instant digital copy.
              </div>

              <ul className="space-y-3.5 text-xs">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green shrink-0" />
                  <span>Physical Standard translation booklet</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green shrink-0" />
                  <span>Premium NFC smart card (Tap-to-verify)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green shrink-0" />
                  <span>Live QR verify database access</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green shrink-0" />
                  <span>Accepted in ALL valid destinations (UAE, USA, Spain, Bali)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green shrink-0" />
                  <span>Free Global Courier Shipping with tracking</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan("NFC_KIT")}
              className="mt-8 w-full bg-green hover:bg-green-600 text-slate-950 font-black text-sm py-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              GET SMART IDP IN 5 MINUTES <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Security badge and Payment icons */}
        <div className="max-w-xl mx-auto text-center mt-12 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <ShieldCheck className="w-4 h-4 text-green" />
            <span>100% Money-Back Guarantee — Not accepted anywhere? Full refund.</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>💳 Visa</span>
            <span>·</span>
            <span>💳 Mastercard</span>
            <span>·</span>
            <span>💳 Amex</span>
            <span>·</span>
            <span>🔒 Stripe</span>
            <span>·</span>
            <span>🛡️ SSL Secure</span>
            <span>·</span>
            <span>🍎 Apple Pay</span>
            <span>·</span>
            <span>🔵 Google Pay</span>
          </div>
        </div>
      </section>

      {/* Traveler Testimonials */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50 w-full">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="eyebrow-pill">CUSTOMER REVIEWS</span>
            <h2 className="font-sora text-3xl font-black text-navy">Trusted by Travelers Worldwide</h2>
            <p className="text-slate-500 text-sm">Real trips. Real verifications. Zero driving issues across the globe.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((r, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 shadow-sm flex flex-col justify-between hover:border-blue/20 transition-all">
                <div className="space-y-4">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-xs md:text-sm leading-relaxed italic">
                    &quot;{r.text}&quot;
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue/10 text-blue flex items-center justify-center text-xs font-black font-sora shrink-0">
                      {r.initials}
                    </div>
                    <div>
                      <div className="font-sora font-black text-xs text-navy">{r.name}</div>
                      <div className="text-[9px] text-slate-400 font-bold mt-0.5">{r.country}</div>
                    </div>
                  </div>
                  <span className="text-lg shrink-0">{r.flag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="eyebrow-pill">POPULAR DESTINATIONS</span>
          <h2 className="font-sora text-3xl font-black text-navy">An IDP is Required in 150+ Countries</h2>
          <p className="text-slate-500 text-sm">Click any country to view full IDP rules, requirements and driving tips</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {destinations.map((d, idx) => (
            <Link
              key={idx}
              href={`/idp/${d.slug}`}
              className="bg-white border border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2.5 shadow-sm hover:border-blue/50 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center transition-transform group-hover:scale-110 duration-200 border border-slate-200/60 shadow-sm bg-white shrink-0">
                <img
                  src={`https://flagcdn.com/w80/${d.code.toLowerCase()}.png`}
                  alt={`${d.name} flag`}
                  className="w-full h-full object-cover"
                />
              </div>
              <h4 className="font-sora text-sm font-black text-navy leading-tight group-hover:text-blue transition-all">{d.name}</h4>
            </Link>
          ))}
        </div>

        <div className="text-center pt-10">
          <Link href="/idp" className="text-blue font-extrabold text-sm hover:underline inline-flex items-center gap-1">
            View All 189+ Countries <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 px-4 bg-slate-50 border-t border-slate-200/50 w-full">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="eyebrow-pill">FAQ</span>
            <h2 className="font-sora text-3xl font-black text-navy">Find Answers to Common Questions</h2>
            <p className="text-slate-500 text-sm">Everything you need to know before applying for your IDP</p>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* Pre-Footer CTA */}
      <section className="dark-bg-pattern text-white py-20 px-4 text-center relative overflow-hidden w-full">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_80%)] pointer-events-none" />
        
        <div className="max-w-3xl mx-auto relative z-10 space-y-6">
          <h2 className="font-sora text-3xl md:text-5xl font-black leading-tight text-white">
            Get Your <span className="text-[#FFDE59]">Smart IDP</span> Today
          </h2>
          <p className="text-white/80 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Apply now and travel stress-free internationally. Less than 5 minutes · Instant digital delivery · NFC Kit home delivery.
          </p>
          <div className="pt-2">
            <a
              href="#plans"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] inline-block cursor-pointer"
            >
              ⚡ APPLY NOW &amp; SAVE
            </a>
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[10px] text-white/50 font-bold uppercase tracking-wider">
            <span>💯 Money-Back</span>
            <span>·</span>
            <span>📱 NFC Verified</span>
            <span>·</span>
            <span>🌍 150+ Countries</span>
            <span>·</span>
            <span>⚡ Instant Delivery</span>
            <span>·</span>
            <span>💬 24/7 Support</span>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
