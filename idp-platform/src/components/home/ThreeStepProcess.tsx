"use client";

import React from "react";
import { useTranslation } from "@/hooks/useTranslation";

export function ThreeStepProcess() {
  const { t } = useTranslation();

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

  return (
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
  );
}
