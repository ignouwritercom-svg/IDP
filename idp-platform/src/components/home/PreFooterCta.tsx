"use client";

import React from "react";
import Link from "next/link";
import { useCMS } from "@/components/CMSProvider";

export function PreFooterCta() {
  const { getCmsText } = useCMS();

  return (
    <section className="dark-bg-pattern text-white py-20 px-4 text-center relative overflow-hidden w-full">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_80%)] pointer-events-none" />
      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <h2 className="font-sora text-3xl md:text-4xl lg:text-5xl font-black leading-tight">
          {getCmsText("site_edit:home:cta_title", "Get Your International Driving Permit Today")}
        </h2>
        <p className="text-white/80 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
          {getCmsText("site_edit:home:cta_subtitle", "Join over 50,000+ smart travellers who have chosen Driving International Association for their global driving documentation. Apply online in 8 minutes.")}
        </p>
        <div className="pt-2">
          <Link
            href="/apply"
            className="bg-green hover:bg-green-600 text-slate-950 font-black text-sm md:text-base py-4.5 px-10 rounded-full transition-all duration-200 custom-shadow-glow hover:scale-[1.02] inline-block cursor-pointer"
          >
            {getCmsText("site_edit:home:cta_btn", "Apply for IDP Online →")}
          </Link>
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[10px] text-white/50 font-bold uppercase tracking-wider">
          <span>🔒 SSL Secure</span>
          <span>·</span>
          <span>✅ 256-bit Encrypted</span>
          <span>·</span>
          <span>💳 Razorpay &amp; Stripe USA</span>
          <span>·</span>
          <span>🛡️ 100% Money-Back</span>
          <span>·</span>
          <span>💬 24/7 Support</span>
        </div>
      </div>
    </section>
  );
}
