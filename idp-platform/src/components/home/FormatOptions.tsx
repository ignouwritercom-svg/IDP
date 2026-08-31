"use client";

import React from "react";
import Link from "next/link";
import { PriceDisplay } from "@/components/PriceDisplay";
import { useCMS } from "@/components/CMSProvider";

export function FormatOptions() {
  const { getCmsText } = useCMS();

  return (
    <section className="py-20 px-4 max-w-6xl mx-auto w-full">
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <span className="eyebrow-pill">
          {getCmsText("site_edit:home:format_eyebrow", "IDP FORMAT OPTIONS")}
        </span>
        <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
          {getCmsText("site_edit:home:format_title", "Choose Your International Driving Permit Format")}
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          {getCmsText("site_edit:home:format_subtitle", "Select the documentation plan that best fits your travel needs. Stretched validity available.")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
        {/* Card 1: NFC Smart Kit */}
        <div className="bg-white border-2 border-green/30 rounded-3xl p-8 md:p-10 shadow-lg relative overflow-hidden flex flex-col justify-between hover:border-green transition-all group">
          {/* Top popular Ribbon tag */}
          <div className="absolute top-0 right-0 bg-green text-slate-950 font-black text-[10px] uppercase tracking-wider py-1 px-4 rounded-bl-xl">
            {getCmsText("site_edit:home:format_opt1_badge", "⭐ RECOMMENDED FOR BALI, THAILAND, UAE")}
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="text-4xl">📦</div>
              <div>
                <h3 className="font-sora text-xl font-black text-navy">
                  {getCmsText("site_edit:home:format_opt1_title", "NFC Smart Kit")}
                </h3>
                <p className="text-slate-400 text-xs font-bold">
                  {getCmsText("site_edit:home:format_opt1_sub", "Physical Booklet + NFC Card + Digital IDP")}
                </p>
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
              {getCmsText("site_edit:home:format_opt1_btn", "Apply for NFC Smart Kit →")}
            </Link>
          </div>
        </div>

        {/* Card 2: Digital IDP */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm relative overflow-hidden flex flex-col justify-between hover:border-blue/30 transition-all group">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="text-4xl">📱</div>
              <div>
                <h3 className="font-sora text-xl font-black text-navy">
                  {getCmsText("site_edit:home:format_opt2_title", "Digital IDP Only")}
                </h3>
                <p className="text-slate-400 text-xs font-bold">
                  {getCmsText("site_edit:home:format_opt2_sub", "PDF Booklet + English Identity Card")}
                </p>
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
              {getCmsText("site_edit:home:format_opt2_btn", "Apply for Digital IDP →")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
