"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useGeoStore } from "@/store/geoStore";
import { getCurrencySymbol } from "@/lib/currency";
import { Coins } from "lucide-react";
import { PartnerModal } from "@/components/PartnerModal";

const CURRENCIES = [
  { code: "USD", label: "$ USD" },
  { code: "INR", label: "₹ INR" },
  { code: "GBP", label: "£ GBP" },
  { code: "EUR", label: "€ EUR" },
  { code: "AUD", label: "A$ AUD" },
  { code: "CAD", label: "CA$ CAD" },
  { code: "SGD", label: "S$ SGD" },
  { code: "AED", label: "AED" },
  { code: "SAR", label: "﷼ SAR" },
  { code: "THB", label: "฿ THB" },
  { code: "MYR", label: "RM MYR" },
  { code: "JPY", label: "¥ JPY" },
  { code: "ZAR", label: "R ZAR" },
  { code: "NZD", label: "NZ$ NZD" },
  { code: "KWD", label: "KD KWD" },
  { code: "QAR", label: "QR QAR" },
  { code: "BHD", label: "BD BHD" },
  { code: "OMR", label: "OMR" },
  { code: "NGN", label: "₦ NGN" },
  { code: "KES", label: "KSh KES" },
  { code: "GHS", label: "₵ GHS" },
  { code: "CNY", label: "¥ CNY" },
];

export function Footer() {
  const { currency, setGeo } = useGeoStore();
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);

  return (
    <>
      <footer className="bg-navy py-14 text-white border-t border-white/5">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
            {/* Column 1: Info & Brand */}
            <div className="col-span-1 md:col-span-2 space-y-4">
              <div>
                <h3 className="font-sora text-xl font-black leading-tight">
                  Driving International
                  <span className="block text-[#FFD700]">Association</span>
                </h3>
              </div>
              <p className="text-white/70 text-xs leading-relaxed max-w-sm">
                A private international association providing International Driving Permit (IDP) assistance and global driving documentation services. Recognised by car rental agencies and road authorities in 189+ countries worldwide.
              </p>
              <div>
                <a
                  href="https://wa.me/66934531077"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#22c55e] hover:bg-[#16a34a] text-white font-sora font-black text-xs px-5 py-3 rounded-full transition-all duration-200 shadow-md shadow-green-500/10 hover:scale-102"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  WhatsApp: +66 934 531 077
                </a>
              </div>
              <div className="inline-block bg-white/5 border border-white/10 rounded-2xl p-4 text-[10px] text-white/50 leading-relaxed">
                <p>™ Trademark Protected Global Identity</p>
                <p>© Copyright 2026 Reserved Content & Design</p>
              </div>
            </div>

            {/* Column 2: Navigate */}
            <div>
              <h4 className="font-sora text-xs font-black uppercase tracking-wider text-white/90 mb-4">
                Navigate
              </h4>
              <ul className="space-y-2.5 text-xs text-white/60">
                <li>
                  <Link href="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition-colors">
                    IDP Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Apply for IDP */}
            <div>
              <h4 className="font-sora text-xs font-black uppercase tracking-wider text-white/90 mb-4">
                Apply for IDP
              </h4>
              <ul className="space-y-2.5 text-xs text-white/60">
                <li>
                  <Link href="/apply-now" className="hover:text-white transition-colors">
                    Apply Online
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => setIsPartnerOpen(true)}
                    className="hover:text-white transition-colors text-left focus:outline-none cursor-pointer"
                  >
                    Partner Program
                  </button>
                </li>
                <li>
                  <a
                    href="https://wa.me/66934531077"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    24/7 Support
                  </a>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contact us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div>
              <h4 className="font-sora text-xs font-black uppercase tracking-wider text-white/90 mb-4">
                Legal
              </h4>
              <ul className="space-y-2.5 text-xs text-white/60">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy & Security
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link href="/refunds" className="hover:text-white transition-colors">
                    Guarantees & Refund
                  </Link>
                </li>
                <li>
                  <Link href="/legal-disclaimer" className="hover:text-white transition-colors">
                    Legal Disclaimer
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-xs md:text-sm text-white/40 text-center md:text-left leading-relaxed">
                {"© "}{new Date().getFullYear()}{" "}Driving International Association. All Rights Reserved. &quot;Driving International Association&quot; and its logo are subject to trademark.
              </p>
              
              {/* Currency Selector */}
              <div className="shrink-0 notranslate">
                <div className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3.5 py-2 transition-all text-white/80">
                  <Coins className="w-3.5 h-3.5 text-white/60" />
                  <select
                    value={currency}
                    onChange={(e) => {
                      const newCurrency = e.target.value;
                      const newSymbol = getCurrencySymbol(newCurrency);
                      setGeo({ currency: newCurrency, symbol: newSymbol });
                    }}
                    className="bg-transparent text-white font-black text-xs outline-none border-none cursor-pointer pr-1"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code} className="text-navy bg-white">
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <p className="text-[11px] md:text-xs text-white/30 leading-relaxed text-justify">
              Driving International Association (DIA) is a private, independent global consultancy operating through a strategic joint venture with Conduccion International Association. We specialize in providing professional IDP assistance and multilingual document translation services in strict adherence to the 1949 Geneva and 1968 Vienna Conventions on Road Traffic. We are a private, non-governmental organisation (NGO) and are NOT affiliated with, endorsed by, or connected to any government authority, Ministry of Transport, RTO, DMV, or licensing body in any country. Our services focus on driving awareness, road safety education, and professional multilingual translation support for domestic licenses. The documents provided by DIA are private multilingual translations intended to overcome language barriers and must always be used alongside a valid domestic driving authorisation. We do not issue official government-issued licenses or permits. Our service fee includes expert document review, professional translation, 24/7 global support, and international express shipping.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating 24/7 Support WhatsApp button */}
      <div className="fixed bottom-6 right-6 z-50 whatsapp-float">
        <a
          href="https://wa.me/66934531077"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-[#22c55e] hover:bg-[#16a34a] text-white font-sora font-black text-xs md:text-sm px-5 py-3.5 rounded-full transition-all duration-200 shadow-xl shadow-green-500/20 hover:scale-105"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          24/7 Support
        </a>
      </div>

      <PartnerModal isOpen={isPartnerOpen} onClose={() => setIsPartnerOpen(false)} />
    </>
  );
}
