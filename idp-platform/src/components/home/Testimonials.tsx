"use client";

import React from "react";
import { Star } from "lucide-react";
import { useCMS } from "@/components/CMSProvider";

export function Testimonials() {
  const { getCmsText } = useCMS();

  const testimonials = [
    {
      name: getCmsText("site_edit:home:testi_1_name", "Sarah Jenkins"),
      dest: getCmsText("site_edit:home:testi_1_dest", "Travelled to Thailand"),
      text: getCmsText("site_edit:home:testi_1_text", "I was super stressed about renting a scooter in Phuket after hearing about police checkpoints. I applied on DIA and got my digital permit in under 45 minutes! The WhatsApp support was incredibly quick to answer my questions.")
    },
    {
      name: getCmsText("site_edit:home:testi_2_name", "Marcus Alvarez"),
      dest: getCmsText("site_edit:home:testi_2_dest", "Travelled to Spain & Italy"),
      text: getCmsText("site_edit:home:testi_2_text", "The Hertz desk in Madrid insisted on seeing an IDP. I didn't have one, but I applied right at the terminal on my phone. Received the digital PDF in an hour, showed it to the agent, and walked out with the keys. Lifesavers!")
    },
    {
      name: getCmsText("site_edit:home:testi_3_name", "Dr. Aditya Sharma"),
      dest: getCmsText("site_edit:home:testi_3_dest", "Travelled to UAE / Dubai"),
      text: getCmsText("site_edit:home:testi_3_text", "I ordered the physical NFC Smart Kit for my road trip around the Emirates. The smart card has a very premium build, and scanning the QR code immediately displays my verified details. Excellent, professional service.")
    }
  ];

  return (
    <section className="py-20 px-4 max-w-6xl mx-auto w-full">
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <span className="eyebrow-pill">
          {getCmsText("site_edit:home:testi_eyebrow", "TESTIMONIALS")}
        </span>
        <h2 className="font-sora text-3xl font-black text-navy">
          {getCmsText("site_edit:home:testi_title", "What Travellers Say About Our IDP")}
        </h2>
        <p className="text-slate-500 text-sm">
          {getCmsText("site_edit:home:testi_subtitle", "Real reviews from smart travellers driving legally abroad with DIA credentials.")}
        </p>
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
  );
}
