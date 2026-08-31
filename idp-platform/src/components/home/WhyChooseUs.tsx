"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useCMS } from "@/components/CMSProvider";

export function WhyChooseUs() {
  const { getCmsText } = useCMS();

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
      title: getCmsText("site_edit:home:benefit_4_title", "100% Money-Back Guarantee"),
      desc: getCmsText("site_edit:home:benefit_4_desc", "We stand behind our service. If your permit is refused at an international car rental counter, we issue a full refund immediately.")
    },
    {
      title: getCmsText("site_edit:home:benefit_5_title", "24/7 WhatsApp Support"),
      desc: getCmsText("site_edit:home:benefit_5_desc", "Our global customer support team is available day and night to assist you with application queries, updates, and general guidance.")
    },
    {
      title: getCmsText("site_edit:home:benefit_6_title", "Secure & Encrypted"),
      desc: getCmsText("site_edit:home:benefit_6_desc", "Your data security is our top priority. We use bank-grade 256-bit encryption to protect your personal details and document uploads.")
    }
  ];

  return (
    <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="eyebrow-pill">
            {getCmsText("site_edit:home:why_eyebrow", "WHY CHOOSE US")}
          </span>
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
  );
}
