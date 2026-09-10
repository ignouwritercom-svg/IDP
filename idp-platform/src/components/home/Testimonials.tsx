"use client";

import React from "react";
import { Star, ExternalLink } from "lucide-react";
import { useCMS } from "@/components/CMSProvider";

export function Testimonials() {
  const { getCmsText } = useCMS();

  const googleReviewUrl = getCmsText("site_edit:home:testi_google_link", "https://g.page/r/CcKIkRHxvbGiEAE/review");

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
    }
  ];

  return (
    <section className="py-20 px-4 max-w-5xl mx-auto w-full">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <span className="eyebrow-pill">
          {getCmsText("site_edit:home:testi_eyebrow", "TESTIMONIALS")}
        </span>
        <h2 className="font-sora text-3xl font-black text-navy">
          {getCmsText("site_edit:home:testi_title", "What Travellers Say About Our IDP")}
        </h2>
        <p className="text-slate-500 text-sm">
          {getCmsText("site_edit:home:testi_subtitle", "Real reviews from smart travellers driving legally abroad with DIA credentials.")}
        </p>

        <div className="pt-2 flex items-center justify-center">
          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold shadow-xs hover:shadow-md hover:border-blue/40 hover:text-blue transition-all group"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>{getCmsText("site_edit:home:testi_btn_label", "Leave or View Reviews on Google")}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue transition-colors" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {testimonials.map((t, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-6.5 shadow-sm flex flex-col justify-between hover:border-blue/20 transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <a
                  href={googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1 rounded-full transition-colors"
                >
                  <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  Verified Review
                </a>
              </div>
              <p className="text-slate-600 text-xs md:text-sm leading-relaxed italic">
                &quot;{t.text}&quot;
              </p>
            </div>
            <div className="pt-5 border-t border-slate-100 mt-5 flex items-center justify-between">
              <div>
                <div className="font-sora font-black text-xs text-navy">{t.name}</div>
                <div className="text-[10px] text-slate-400 font-bold mt-0.5">{t.dest}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <a
          href={googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-bold text-blue hover:text-navy transition-colors group"
        >
          <span>Read all customer feedback & leave a Google review</span>
          <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </section>
  );
}

