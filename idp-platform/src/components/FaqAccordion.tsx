"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { DEFAULT_HOME_FAQS, type HomeFaq } from "@/lib/homeFaqs";

export function FaqAccordion({
  faqs = DEFAULT_HOME_FAQS,
}: {
  faqs?: HomeFaq[];
}) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {faqs.map((faq) => {
        const isOpen = openFaqId === faq.id;
        return (
          <div
            key={faq.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all shadow-sm"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`home-faq-answer-${faq.id}`}
              onClick={() => toggleFaq(faq.id)}
              className="w-full text-left p-5 flex items-center justify-between gap-4 font-sora font-black text-sm text-navy hover:text-blue transition-colors cursor-pointer"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-blue" : ""}`}
              />
            </button>
            <div
              id={`home-faq-answer-${faq.id}`}
              hidden={!isOpen}
              className="p-5 border-t border-slate-100 bg-slate-50/50 text-xs md:text-sm text-slate-500 leading-relaxed"
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
