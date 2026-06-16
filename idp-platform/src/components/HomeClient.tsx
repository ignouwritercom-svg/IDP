"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { useCMS } from "@/components/CMSProvider";
import { PriceDisplay } from "@/components/PriceDisplay";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PartnerModal } from "@/components/PartnerModal";
import {
  ShieldCheck,
  Zap,
  Lock,
  MessageSquare,
  Globe,
  Scale,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  BookOpen,
  FileText,
  Star,
  AlertTriangle
} from "lucide-react";

export function HomeClient() {
  const { t } = useTranslation();
  const { getCmsText } = useCMS();
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);

  const stats = [
    { num: "189+", label: t("stats.countries") || "Countries Recognised" },
    { num: "50K+", label: t("stats.idps") || "IDP Applications Processed" },
    { num: "8min", label: t("stats.time") || "Average Application Time" },
    { num: "3yr", label: t("stats.validity") || "Maximum IDP Validity" }
  ];

  const steps = [
    {
      step: "01",
      title: t("howItWorks.step1_title") || "Apply Online",
      desc: t("howItWorks.step1_desc") || "Fill out our simplified, 3-minute application form with your basic details and select your desired validity (1, 2, or 3 years)."
    },
    {
      step: "02",
      title: t("howItWorks.step2_title") || "Upload Documents",
      desc: t("howItWorks.step2_desc") || "Quickly upload a clear photo of your valid domestic driver's license (front & back) and a passport-style headshot."
    },
    {
      step: "03",
      title: t("howItWorks.step4_title") || "Receive & Drive",
      desc: t("howItWorks.step4_desc") || "Get your digital IDP booklet via email within 2 hours. Your physical printed booklet and high-tech smart card are shipped the same day."
    }
  ];

  const whyChooseUs = [
    {
      title: getCmsText("site_edit:home:benefit_1_title", "Fast IDP Delivery"),
      desc: getCmsText("site_edit:home:benefit_1_desc", "Our streamlined digital system ensures your application is processed and approved in under 2 hours, with digital delivery straight to your inbox.")
    },
    {
      title: getCmsText("site_edit:home:benefit_2_title", "189+ Countries Recognised"),
      desc: getCmsText("site_edit:home:benefit_2_desc", "Fully compliant with the 1949 and 1968 international road traffic conventions, ensuring wide acceptance across all major destinations.")
    },
    {
      title: getCmsText("site_edit:home:benefit_3_title", "NFC & QR Verification"),
      desc: getCmsText("site_edit:home:benefit_3_desc", "Every physical smart card includes a live NFC chip and secure QR code, enabling instant translation and verification by road authorities.")
    },
    {
      title: "100% Money-Back Guarantee",
      desc: "We stand behind our service. If your permit is refused at an international car rental counter, we issue a full refund immediately."
    },
    {
      title: "24/7 WhatsApp Support",
      desc: "Our global customer support team is available day and night to assist you with application queries, updates, and general guidance."
    },
    {
      title: "Secure & Encrypted",
      desc: "Your data security is our top priority. We use bank-grade 256-bit encryption to protect your personal details and document uploads."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Jenkins",
      dest: "Travelled to Thailand",
      text: "I was super stressed about renting a scooter in Phuket after hearing about police checkpoints. I applied on DIA and got my digital permit in under 45 minutes! The WhatsApp support was incredibly quick to answer my questions."
    },
    {
      name: "Marcus Alvarez",
      dest: "Travelled to Spain & Italy",
      text: "The Hertz desk in Madrid insisted on seeing an IDP. I didn't have one, but I applied right at the terminal on my phone. Received the digital PDF in an hour, showed it to the agent, and walked out with the keys. Lifesavers!"
    },
    {
      name: "Dr. Aditya Sharma",
      dest: "Travelled to UAE / Dubai",
      text: "I ordered the physical NFC Smart Kit for my road trip around the Emirates. The smart card has a very premium build, and scanning the QR code immediately displays my verified details. Excellent, professional service."
    }
  ];

  return (
    <>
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
      {/* SECTION 2: Premium Hero Banner */}
      <section className="dark-bg-pattern text-white pt-24 pb-36 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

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
              Apply as Partner 🤝
            </button>
          </div>

          {/* Quick-Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-y-3 gap-x-6 pt-8 text-xs text-white/70 font-semibold">
            <span className="flex items-center gap-1.5">✓ Instant Digital Delivery</span>
            <span className="flex items-center gap-1.5">🛡️ 100% Money-Back Guarantee</span>
            <span className="flex items-center gap-1.5">🔒 Secure Application</span>
            <span className="flex items-center gap-1.5">💬 24/7 WhatsApp Support</span>
          </div>

          {/* Warning Banner */}
          <div className="bg-amber-500/10 border border-amber-500/20 max-w-xl mx-auto rounded-xl p-3 text-[11px] md:text-xs text-amber-300 flex items-center justify-center gap-2 mt-8">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>The IDP is a supplementary translation document and must be carried alongside your valid domestic driving license at all times.</span>
          </div>
        </div>

        {/* Curved bottom edge separator */}
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-bg-custom rounded-t-[50%] md:rounded-t-[100%]" />
      </section>

      {/* SECTION 3: Rental Partners Logo Band */}
      <section className="-mt-1 bg-[#001A66] py-8 px-4 text-center">
        <div className="max-w-5xl mx-auto">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-extrabold mb-5">
            INTERNATIONAL DRIVING PERMIT ACCEPTED AT ALL MAJOR CAR RENTAL COMPANIES WORLDWIDE
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            <span className="bg-[#006e44] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              Enterprise
            </span>
            <span className="bg-[#ffcc00] text-black font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              HERTZ
            </span>
            <span className="bg-[#d71920] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              Avis
            </span>
            <span className="bg-[#002f6c] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              Budget
            </span>
            <span className="bg-[#ff5a00] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              SIXT
            </span>
            <span className="bg-[#252525] text-white font-sora font-black text-xs md:text-sm px-5 py-2 rounded-md tracking-wide">
              Europcar
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 4: Core Statistics Banner */}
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

      {/* SECTION 5: "What is an IDP?" Showcase Card */}
      <section id="what-is-idp" className="py-20 px-4 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="bg-[#0033cc] text-white rounded-[32px] p-8 md:p-14 shadow-2xl relative overflow-hidden flex flex-col gap-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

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

      {/* SECTION 6: Simple 3-Step Process */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50">
        <div className="max-w-6xl mx-auto">

          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="eyebrow-pill">SIMPLE 3-STEP PROCESS</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              How to Get Your <span className="text-blue">International Driving Permit</span>
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Complete your IDP application entirely online — from anywhere in the world. No tedious office visits required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-8 relative flex flex-col justify-between shadow-sm hover:shadow-md hover:border-blue/30 transition-all group">
                <div className="space-y-4">
                  <div className="font-sora text-4xl font-black text-blue/15 leading-none transition-colors group-hover:text-blue/30">
                    {s.step}
                  </div>
                  <h3 className="font-sora text-lg font-black text-navy">{s.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 7: IDP Format Options */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="eyebrow-pill">IDP FORMAT OPTIONS</span>
          <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
            Choose Your International Driving Permit Format
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Select the documentation plan that best fits your travel needs. Stretched validity available.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">

          {/* Card 1: NFC Smart Kit */}
          <div className="bg-white border-2 border-green/30 rounded-3xl p-8 md:p-10 shadow-lg relative overflow-hidden flex flex-col justify-between hover:border-green transition-all group">
            {/* Top popular Ribbon tag */}
            <div className="absolute top-0 right-0 bg-green text-slate-950 font-black text-[10px] uppercase tracking-wider py-1 px-4 rounded-bl-xl">
              ⭐ RECOMMENDED FOR BALI, THAILAND, UAE
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="text-4xl">📦</div>
                <div>
                  <h3 className="font-sora text-xl font-black text-navy">NFC Smart Kit</h3>
                  <p className="text-slate-400 text-xs font-bold">Physical Booklet + NFC Card + Digital IDP</p>
                </div>
              </div>

              <ul className="space-y-3.5 border-t border-slate-100 pt-6">
                {[
                  "Physical translation booklet (durable multi-page print)",
                  "NFC-enabled hard smart card with live QR database scan",
                  "High-resolution digital IDP copy delivered to your email",
                  "Accepted at all major international car rental counters",
                  "Highly recommended for Bali, Thailand, Spain, UAE, Japan",
                  "Available in 1, 2, and 3-year validity options",
                  "Dispatched globally with tracking inside 24 hours"
                ].map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                    <span className="text-green font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
              <div className="flex items-baseline gap-2">
                <PriceDisplay usd={45} className="text-slate-400 text-xs line-through" />
                <PriceDisplay usd={32} className="text-navy font-sora text-3xl font-black" />
                <span className="text-slate-400 text-xs">/ plan</span>
              </div>
              <Link
                href="/apply"
                className="w-full bg-green hover:bg-green-600 text-slate-950 font-black text-center py-3.5 rounded-xl block transition-all shadow-md"
              >
                Apply for NFC Smart Kit →
              </Link>
            </div>
          </div>

          {/* Card 2: Digital IDP */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm relative overflow-hidden flex flex-col justify-between hover:border-blue/30 transition-all group">

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="text-4xl">📱</div>
                <div>
                  <h3 className="font-sora text-xl font-black text-navy">Digital IDP Only</h3>
                  <p className="text-slate-400 text-xs font-bold">PDF Booklet + English Identity Card</p>
                </div>
              </div>

              <ul className="space-y-3.5 border-t border-slate-100 pt-6">
                {[
                  "Delivered directly to your inbox within 2 hours",
                  "Secure digital translation booklet in high-quality PDF",
                  "Multilingual digital identity card with database lookup",
                  "Ideal for last-minute, urgent road travel needs",
                  "Accepted across most destinations in Europe and Americas",
                  "Available in 1, 2, and 3-year validity options",
                  "⚠️ UAE, Thailand, Bali require a physical printed booklet"
                ].map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                    <span className="text-blue font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
              <div className="flex items-baseline gap-2">
                <PriceDisplay usd={30} className="text-slate-400 text-xs line-through" />
                <PriceDisplay usd={21} className="text-navy font-sora text-3xl font-black" />
                <span className="text-slate-400 text-xs">/ plan</span>
              </div>
              <Link
                href="/apply"
                className="w-full bg-blue hover:bg-navy text-white font-black text-center py-3.5 rounded-xl block transition-all shadow-md"
              >
                Apply for Digital IDP →
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 8: "Why Choose Us" Trust Grid */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50">
        <div className="max-w-6xl mx-auto">

          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="eyebrow-pill">WHY CHOOSE US</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              {getCmsText("site_edit:home:why_heading", "Why Travellers Trust Driving International Association")}
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              {getCmsText("site_edit:home:why_subtitle", "We specialise exclusively in International Driving Permits — delivering the fastest, most reliable IDP assistance services for travelers globally.")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyChooseUs.map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-blue/30 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-blue/8 rounded-xl flex items-center justify-center mb-5">
                    <CheckCircle2 className="w-5 h-5 text-blue" />
                  </div>
                  <h3 className="font-sora text-base font-black text-navy mb-2">{item.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 9: Simple, Transparent IDP Pricing Matrix */}
      <section className="py-20 px-4 w-full">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="eyebrow-pill">NO HIDDEN FEES</span>
            <h2 className="font-sora text-3xl font-black text-navy">Simple, Transparent IDP Pricing</h2>
            <p className="text-slate-500 text-xs md:text-sm">One-time payment. No hidden subscription charges. 100% money-back guarantee included.</p>
          </div>

          {/* Pricing Table */}
          <div className="bg-white border border-slate-200 rounded-[28px] overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-sora text-[11px] font-black uppercase tracking-widest">
                    <th className="p-5">INTERNATIONAL DRIVING PERMIT PLAN</th>
                    <th className="p-5 text-center">REGULAR</th>
                    <th className="p-5 text-center text-[#FFDE59]">OUR PRICE</th>
                    <th className="p-5 text-center">YOU SAVE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {[
                    { name: "📦 1 Year NFC Smart Kit (Physical + Digital IDP)", regular: 45, price: 32, save: 13, highlight: false },
                    { name: "📦 2 Year NFC Smart Kit (Physical + Digital IDP)", regular: 50, price: 37, save: 13, highlight: false },
                    { name: "📦 3 Year NFC Smart Kit (Physical + Digital IDP) ⭐ Best Value", regular: 55, price: 42, save: 13, highlight: true },
                    { name: "📱 1 Year Digital IDP Only", regular: null, price: 21, save: null, highlight: false },
                    { name: "📱 2 Year Digital IDP Only", regular: null, price: 26, save: null, highlight: false },
                    { name: "📱 3 Year Digital IDP Only", regular: null, price: 32, save: null, highlight: false }
                  ].map((row, idx) => (
                    <tr key={idx} className={`hover:bg-slate-50/50 ${row.highlight ? "bg-green/5 font-bold" : ""}`}>
                      <td className="p-5 font-medium text-navy">{row.name}</td>
                      <td className="p-5 text-center text-slate-400 line-through">
                        {row.regular ? <PriceDisplay usd={row.regular} /> : "—"}
                      </td>
                      <td className={`p-5 text-center text-sm ${row.highlight ? "text-green font-black" : "text-navy font-bold"}`}>
                        <PriceDisplay usd={row.price} />
                      </td>
                      <td className="p-5 text-center text-green font-bold">
                        {row.save ? <PriceDisplay usd={row.save} /> : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-center items-center gap-4 flex-wrap pt-6 text-[11px] text-slate-400 font-medium">
            <span>🛡️ 100% Money-Back Guarantee</span>
            <span>·</span>
            <span>🔒 Secure via Razorpay &amp; PayPal Payments</span>
          </div>

          <div className="text-center pt-8">
            <Link
              href="/apply"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.01] inline-block cursor-pointer"
            >
              Apply for Your IDP Now →
            </Link>
          </div>

        </div>
      </section>

      {/* SECTION 10: "Where Your IDP is Recognised" Country Guide */}
      <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50 w-full">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="eyebrow-pill">DESTINATION GUIDE</span>
            <h2 className="font-sora text-3xl font-black text-navy">Where Your IDP is Recognised</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Your International Driving Permit is recognised in over 189 countries. Here are the most popular travel destinations for DIA permit holders.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { code: "TH", name: "Thailand", slug: "idp-thailand", flag: "🇹🇭" },
              { code: "ID", name: "Indonesia", slug: "idp-indonesia", flag: "🇮🇩" },
              { code: "MY", name: "Malaysia", slug: "idp-malaysia", flag: "🇲🇾" },
              { code: "SG", name: "Singapore", slug: "idp-singapore", flag: "🇸🇬" },
              { code: "VN", name: "Vietnam", slug: "idp-vietnam", flag: "🇻🇳" },
              { code: "PH", name: "Philippines", slug: "idp-philippines", flag: "🇵🇭" },
              { code: "KH", name: "Cambodia", slug: "idp-cambodia", flag: "🇰🇭" },
              { code: "BN", name: "Brunei", slug: "idp-brunei", flag: "🇧🇳" }
            ].map((c, idx) => (
              <Link
                key={idx}
                href={`/idp/${c.slug}`}
                className="bg-white border border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2.5 shadow-sm hover:border-blue/50 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center transition-transform group-hover:scale-110 duration-200 border border-slate-200/60 shadow-sm bg-white shrink-0">
                  <img
                    src={`https://flagcdn.com/w80/${c.code.toLowerCase()}.png`}
                    alt={`${c.name} flag`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-sora text-sm font-black text-navy leading-tight group-hover:text-blue transition-all">{c.name}</h4>
              </Link>
            ))}
          </div>

          <div className="text-center pt-10">
            <Link href="/idp" className="text-blue font-extrabold text-sm hover:underline inline-flex items-center gap-1">
              View All 189+ Countries <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 11: traveler Testimonials */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="eyebrow-pill">TESTIMONIALS</span>
          <h2 className="font-sora text-3xl font-black text-navy">What Travellers Say About Our IDP</h2>
          <p className="text-slate-500 text-sm">Real reviews from smart travellers driving legally abroad with DIA credentials.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 shadow-sm flex flex-col justify-between hover:border-blue/20 transition-all">
              <div className="space-y-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-xs md:text-sm leading-relaxed italic">
                  &quot;{t.text}&quot;
                </p>
              </div>
              <div className="pt-5 border-t border-slate-100 mt-5">
                <div className="font-sora font-black text-xs text-navy">{t.name}</div>
                <div className="text-[10px] text-slate-400 font-bold mt-0.5">{t.dest}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 12: Accordion FAQs */}
      <section className="py-20 px-4 bg-slate-50 border-t border-slate-200/50 w-full">
        <div className="max-w-4xl mx-auto">

          <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="eyebrow-pill">GOT QUESTIONS?</span>
            <h2 className="font-sora text-3xl font-black text-navy">International Driving Permit FAQs</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Find answers to the most common queries regarding IDP validity, rental counter rules, and local regulations.
            </p>
          </div>

          <FaqAccordion />

        </div>
      </section>

      {/* SECTION 13: Pre-Footer CTA Banner */}
      <section className="dark-bg-pattern text-white py-20 px-4 text-center relative overflow-hidden w-full">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_80%)] pointer-events-none" />
        <div className="max-w-3xl mx-auto relative z-10 space-y-6">
          <h2 className="font-sora text-3xl md:text-4xl lg:text-5xl font-black leading-tight">
            Get Your <span className="text-[#FFDE59]">International Driving Permit</span> Today
          </h2>
          <p className="text-white/80 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Join over 50,000+ smart travellers who have chosen Driving International Association for their global driving documentation. Apply online in 8 minutes.
          </p>
          <div className="pt-2">
            <Link
              href="/apply"
              className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] inline-block cursor-pointer"
            >
              Apply for IDP Online →
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[10px] text-white/50 font-bold uppercase tracking-wider">
            <span>🔒 SSL Secure</span>
            <span>·</span>
            <span>✅ 256-bit Encrypted</span>
            <span>·</span>
            <span>💳 Razorpay &amp; PayPal</span>
            <span>·</span>
            <span>🛡️ 100% Money-Back</span>
            <span>·</span>
            <span>💬 24/7 Support</span>
          </div>
        </div>
      </section>
      <PartnerModal isOpen={isPartnerOpen} onClose={() => setIsPartnerOpen(false)} />
    </>
  );
}
