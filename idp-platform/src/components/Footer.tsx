"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useGeoStore } from "@/store/geoStore";
import { getCurrencySymbol } from "@/lib/currency";
import { Coins } from "lucide-react";
import { OPEN_COOKIE_SETTINGS_EVENT } from "./CookieConsent";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import dynamic from "next/dynamic";
import { useCMS } from "@/components/CMSProvider";
import { FOOTER_BUSINESS_NAME_KEY, FOOTER_BUSINESS_LOCATION_KEY, FOOTER_REGISTRATIONS_KEY, DEFAULT_FOOTER_BUSINESS_NAME, DEFAULT_FOOTER_BUSINESS_LOCATION, DEFAULT_FOOTER_REGISTRATIONS, parseChips } from "@/lib/footerRegistrations";

const PartnerModal = dynamic(() => import("@/components/PartnerModal").then((m) => m.PartnerModal), {
  ssr: false,
});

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
  const { setGeo } = useGeoStore();
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);
  const { getCmsText } = useCMS();
  const businessName = getCmsText(FOOTER_BUSINESS_NAME_KEY, DEFAULT_FOOTER_BUSINESS_NAME);
  const businessLocation = getCmsText(FOOTER_BUSINESS_LOCATION_KEY, DEFAULT_FOOTER_BUSINESS_LOCATION);
  const registrations = parseChips(getCmsText(FOOTER_REGISTRATIONS_KEY, DEFAULT_FOOTER_REGISTRATIONS));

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
                An independent, private organization providing multilingual driving-document translation and travel documentation assistance.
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
              <Link
                href="/registered-business"
                className="block max-w-sm bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-4 transition-colors"
              >
                <p className="font-sora text-xs font-black text-white/90 mb-1.5">Registered Business</p>
                <p className="text-[11px] text-white/60 leading-relaxed">{businessName}</p>
                <p className="text-[11px] text-white/60 leading-relaxed">{businessLocation}</p>
              </Link>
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
                  <Link href="/corporate-profile" className="hover:text-white transition-colors">
                    Corporate Profile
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
                    Disclaimer
                  </Link>
                </li>
                <li>
                  <Link href="/cookie-policy" className="hover:text-white transition-colors">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
                    className="hover:text-white transition-colors text-left"
                  >
                    Cookie Settings
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Organizational Registrations */}
          {registrations.length > 0 && (
            <div className="border-t border-white/10 py-6">
              <h4 className="font-sora text-xs font-black uppercase tracking-wider text-white/90 mb-3">
                Organizational Registrations
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                {registrations.map((r) => (
                  <span
                    key={r}
                    className="bg-white/5 border border-white/10 text-white/70 text-[10px] font-bold px-2.5 py-1 rounded-full"
                  >
                    {r}
                  </span>
                ))}
              </div>
              <Link
                href="/organization-registration"
                className="inline-block mt-3 text-[11px] font-bold text-[#FFD700] hover:underline"
              >
                View Registration Details →
              </Link>
            </div>
          )}

          {/* Social Links Row */}
          <div className="border-t border-white/10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-sora text-xs font-black uppercase tracking-wider text-white/90">
                Follow Us On Social Media
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://www.instagram.com/theofficial_idp?stkn=aG5sdzQzZ3ZxaTc5"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:border-transparent text-white/70 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a
                href="https://www.facebook.com/share/18vGbxH7kj/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-[#1877F2] hover:border-transparent text-white/70 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href="https://www.threads.com/@theofficial_idp?igshid=NTc4MTIwNjQ2YQ=="
                target="_blank"
                rel="noopener noreferrer"
                title="Threads"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-black hover:border-white/30 text-white/70 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.186 24.004c-3.14 0-5.833-.94-7.85-2.748-2.127-1.905-3.238-4.606-3.238-7.868 0-3.323 1.157-6.072 3.346-7.954C6.544 3.633 9.4 2.7 12.637 2.7c3.21 0 6.002.957 8.093 2.766 1.954 1.69 3.018 4.095 3.018 6.947 0 2.91-1.077 5.394-3.116 7.185-1.986 1.745-4.707 2.63-7.868 2.63-.442 0-.895-.017-1.354-.05-1.253 2.115-3.376 3.407-5.918 3.407-1.747 0-3.26-.607-4.258-1.71-.977-1.082-1.41-2.585-1.218-4.23.328-2.827 2.457-5.05 5.253-5.503.738-.118 1.488-.135 2.222-.05.158-1.52.748-2.723 1.728-3.52 1.012-.824 2.368-1.21 3.924-1.115 1.54.095 2.802.726 3.649 1.826.792 1.03 1.11 2.378.92 3.896-.282 2.245-1.764 4.05-3.797 4.634-2.008.577-4.148.163-5.565-1.08-.288-.253-.537-.534-.746-.838-.934.348-1.727.973-2.23 1.76-.51.796-.69 1.758-.508 2.707.187.974.757 1.737 1.605 2.15.83.404 1.854.49 2.884.24 1.344-.326 2.464-1.206 3.155-2.478.432.062.868.093 1.306.093 2.57 0 4.743-.702 6.284-2.032 1.573-1.358 2.39-3.23 2.39-5.414 0-2.19-.806-4.04-2.332-5.35-1.637-1.405-3.83-2.15-6.342-2.15-2.548 0-4.78.756-6.455 2.185-1.715 1.464-2.617 3.568-2.617 6.084 0 2.502.87 4.563 2.518 5.96 1.53 1.298 3.585 1.956 6.11 1.956z"/>
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/driving-international-association-88b4583b9?utm_source=share_via&utm_content=profile&utm_medium=member_ios"
                target="_blank"
                rel="noopener noreferrer"
                title="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-[#0A66C2] hover:border-transparent text-white/70 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z"/>
                </svg>
              </a>
              <a
                href="https://x.com/internatio82273?s=11&t=kMtmwEBJvVxacSVU1uRRHA"
                target="_blank"
                rel="noopener noreferrer"
                title="X (Twitter)"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-black hover:border-white/30 text-white/70 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-xs md:text-sm text-white/40 text-center md:text-left leading-relaxed">
                {"© "}{new Date().getFullYear()}{" "}Driving International Association. All Rights Reserved. &quot;Driving International Association&quot; and its logo are subject to trademark.
              </p>
            </div>

            <p className="text-[11px] md:text-xs text-white/30 leading-relaxed text-justify">
              Driving International Association is an independent private organization. Its private translation documents are not government-issued IDPs and do not replace an officially authorized permit where required.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      <FloatingWhatsApp />

      {isPartnerOpen && (
        <PartnerModal isOpen={isPartnerOpen} onClose={() => setIsPartnerOpen(false)} />
      )}
    </>
  );
}
