"use client";
 
import React, { useState, useMemo } from "react";
import { Search, MessageCircle } from "lucide-react";
 
interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  order: number;
  isActive: boolean;
}
 
interface FaqListProps {
  faqs: FAQItem[];
}

const STATIC_CATEGORIES = [
  { id: "basics", label: "IDP Basics", bg: "bg-[#E8EEFF]", text: "text-[#0033CC]" },
  { id: "countries", label: "Country Guides", bg: "bg-[#FFF3E0]", text: "text-[#E65100]" },
  { id: "apply", label: "How to Apply", bg: "bg-[#E8FFF0]", text: "text-[#00AA44]" },
  { id: "pricing", label: "Plans & Pricing", bg: "bg-[#F3E5F5]", text: "text-[#6A1B9A]" },
  { id: "policy", label: "Refund & Policy", bg: "bg-[#FFEBEE]", text: "text-[#CC0000]" },
];
 
export default function FaqList({ faqs }: FaqListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  // Compute dynamic category list combining defaults and database categories
  const categories = useMemo(() => {
    const list = [...STATIC_CATEGORIES];
    faqs.forEach((faq) => {
      if (faq.category) {
        const exists = list.some((c) => c.id === faq.category);
        if (!exists) {
          list.push({
            id: faq.category,
            label: faq.category,
            bg: "bg-[#F3F4F6]",
            text: "text-[#4B5563]",
          });
        }
      }
    });
    return [{ id: "all", label: "All Questions", bg: "bg-[#E8EEFF]", text: "text-[#0033CC]" }, ...list];
  }, [faqs]);
 
  const filteredFaqs = faqs.filter((faq) => {
    // Category match
    const categoryMatch = activeCategory === "all" || faq.category === activeCategory;
 
    // Search match
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      faq.question.toLowerCase().includes(searchLower) ||
      faq.answer.toLowerCase().includes(searchLower) ||
      (faq.category || "").toLowerCase().includes(searchLower);
 
    return categoryMatch && matchesSearch;
  });
 
  const toggleFaq = (id: string) => {
    setOpenId(openId === id ? null : id);
  };
 
  const getCategoryDetails = (catId: string | null) => {
    const defaultDetails = { label: "General", bg: "bg-[#E8EEFF]", text: "text-[#0033CC]" };
    if (!catId) return defaultDetails;
    return categories.find((c) => c.id === catId) || defaultDetails;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pb-20 w-full">
      {/* Search Input */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search FAQs — Dubai, USA, Thailand, refund, documents..."
          className="block w-full pl-11 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0033cc] focus:border-transparent text-gray-800 placeholder-gray-400 font-sans transition-all text-base"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 flex-wrap mb-8">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                // Clear open FAQ or reset to first matching
                setOpenId(null);
              }}
              className={`px-4 py-2 rounded-full font-sora font-extrabold text-xs tracking-wide cursor-pointer transition-all duration-250 border ${
                isActive
                  ? "bg-[#0033cc] text-white border-[#0033cc] shadow-md shadow-[#0033cc]/10"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* FAQ Items */}
      <div className="space-y-4">
        {filteredFaqs.map((faq, index) => {
          const isOpen = openId === faq.id;
          const catDetails = getCategoryDetails(faq.category);

          return (
            <div
              key={faq.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200"
            >
              {/* Question Header */}
              <button
                onClick={() => toggleFaq(faq.id)}
                className={`w-full text-left px-6 py-5 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                  isOpen ? "bg-[#f8f9ff]" : "hover:bg-[#fcfdff]"
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`w-7 height-7 aspect-square rounded-full flex items-center justify-center text-xs font-sora font-black shrink-0 ${
                      isOpen ? "bg-[#001A66] text-white" : "bg-[#0033cc] text-white"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-sora font-extrabold uppercase tracking-wider shrink-0 ${catDetails.bg} ${catDetails.text}`}
                  >
                    {catDetails.label}
                  </span>
                  <span className="font-sora font-extrabold text-sm md:text-base text-[#001A66] leading-snug truncate-none">
                    {faq.question}
                  </span>
                </div>
                <span
                  className={`text-[#0033cc] text-xs font-bold transition-transform duration-200 shrink-0 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              {/* Answer Content */}
              {isOpen && (
                <div className="px-6 pb-6 pt-4 border-t border-gray-100 text-gray-700 text-sm md:text-base leading-relaxed bg-white">
                  <div
                    className="faq-answer-markup space-y-3"
                    dangerouslySetInnerHTML={{ __html: faq.answer }}
                  />
                </div>
              )}
            </div>
          );
        })}

        {filteredFaqs.length === 0 && (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl shadow-sm">
            <span className="text-5xl block mb-4">🔍</span>
            <h3 className="font-sora font-black text-gray-700 text-lg mb-1">No results found.</h3>
            <p className="text-gray-400 text-sm">
              Try different keywords or browse by category above.
            </p>
          </div>
        )}
      </div>

      {/* Styled markup injector for accordion answers */}
      <style dangerouslySetInnerHTML={{ __html: `
        .faq-answer-markup strong {
          color: #001A66;
          font-weight: 800;
        }
        .faq-answer-markup ul {
          list-style-type: disc;
          padding-left: 1.25rem;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .faq-answer-markup li {
          margin-bottom: 0.25rem;
        }
        .faq-answer-markup .tip {
          background: #E8EEFF;
          border-left: 3px solid #0033CC;
          padding: 10px 14px;
          border-radius: 0 8px 8px 0;
          margin-top: 12px;
          font-size: 13px;
          color: #001A66;
          font-weight: 600;
        }
        .faq-answer-markup .warn {
          background: #fff8e1;
          border-left: 3px solid #F9A825;
          padding: 10px 14px;
          border-radius: 0 8px 8px 0;
          margin-top: 12px;
          font-size: 13px;
          color: #7B5800;
          font-weight: 600;
        }
      ` }} />

      {/* Still have questions CTA */}
      <div className="mt-16 bg-[#001A66] rounded-3xl p-8 md:p-10 text-center text-white shadow-xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#0033cc] rounded-full blur-3xl opacity-30 -mr-10 -mt-10 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
            <MessageCircle className="w-8 h-8 text-[#FFD700]" />
          </div>
          <h3 className="font-sora font-black text-xl md:text-2xl mb-2 text-[#FFD700]">Still Have Questions?</h3>
          <p className="text-white/80 text-sm md:text-base max-w-lg mx-auto mb-8">
            Our support team is available 24/7 on WhatsApp, email, and live chat. Or apply right now — the process takes just 8 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="/apply"
              className="w-full sm:w-auto px-8 py-4 bg-[#FFD700] hover:bg-[#FFE033] text-[#001A66] font-sora font-extrabold rounded-xl transition-all duration-200 shadow-md shadow-black/10"
            >
              Apply IDP — From $24 →
            </a>
            <a
              href="https://wa.me/66934531077"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-8 py-4 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-sora font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all duration-200"
            >
              💬 WhatsApp Support
            </a>
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/50 font-sans">
            <span>8 minutes · Instant digital delivery · 150+ countries · 100% money-back guarantee</span>
            <span>📧 info@drivinginternationalassociation.com · +66 93 453 1077</span>
          </div>
        </div>
      </div>
    </div>
  );
}
