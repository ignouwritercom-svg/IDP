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
    <footer className="bg-navy py-12 text-white">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-navy font-sora font-bold">
                DIA
              </div>
              <span className="font-sora text-lg font-black">
                Driving International Association
              </span>
            </div>
            <p className="text-white/60 text-sm max-w-sm">
              The fastest, most reliable way to get your International Driving Permit online. 
              Recognized worldwide with a 100% money-back guarantee.
            </p>
          </div>
          <div>
            <h4 className="font-sora font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/60 text-left">
              <li><Link href="/" className="hover:text-white transition-colors">All Countries</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li>
                <button 
                  onClick={() => setIsPartnerOpen(true)} 
                  className="hover:text-white transition-colors text-left focus:outline-none"
                >
                  Apply as Partner
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-sora font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refunds" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/legal-disclaimer" className="hover:text-white transition-colors">Legal Disclaimer</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-white/40">
          <div className="flex flex-col gap-1 text-center md:text-left">
            <p>© {new Date().getFullYear()} Driving International Association. All rights reserved.</p>
            <p className="text-white/30">
              An IDP must always be carried alongside your original valid domestic driving license.
            </p>
          </div>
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
      </div>
      <PartnerModal isOpen={isPartnerOpen} onClose={() => setIsPartnerOpen(false)} />
    </footer>
  );
}
