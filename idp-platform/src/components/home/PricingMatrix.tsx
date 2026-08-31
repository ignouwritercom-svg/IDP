"use client";

import React from "react";
import Link from "next/link";
import { PriceDisplay } from "@/components/PriceDisplay";
import { useCMS } from "@/components/CMSProvider";

export function PricingMatrix() {
  const { getCmsText } = useCMS();

  return (
    <section className="py-20 px-4 w-full">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="eyebrow-pill">
            {getCmsText("site_edit:home:pricing_eyebrow", "NO HIDDEN FEES")}
          </span>
          <h2 className="font-sora text-3xl font-black text-navy">
            {getCmsText("site_edit:home:pricing_title", "Simple, Transparent IDP Pricing")}
          </h2>
          <p className="text-slate-500 text-xs md:text-sm">
            {getCmsText("site_edit:home:pricing_subtitle", "One-time payment. No hidden subscription charges. 100% money-back guarantee included.")}
          </p>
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
          <span>🔒 Secure via Razorpay &amp; Stripe Payments</span>
        </div>

        <div className="text-center pt-8">
          <Link
            href="/apply"
            className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.01] inline-block cursor-pointer"
          >
            {getCmsText("site_edit:home:pricing_btn", "Apply for Your IDP Now →")}
          </Link>
        </div>
      </div>
    </section>
  );
}
