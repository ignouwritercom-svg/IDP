"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";

const DesktopAuth = dynamic(() => import("./header/AuthenticatedActions").then(m => m.DesktopAuth), {
  ssr: false,
});

const MobileAuth = dynamic(() => import("./header/AuthenticatedActions").then(m => m.MobileAuth), {
  ssr: false,
});

const QrScannerModal = dynamic(() => import("./header/QrScannerModal"), {
  ssr: false,
});

import {
  X,
  ArrowRight,
  Menu,
  QrCode,
  Globe,
} from "lucide-react";
import { useGeoStore } from "@/store/geoStore";
import { useTranslation } from "@/hooks/useTranslation";
import { getCurrencySymbol } from "@/lib/currency";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "ja", label: "日本語" },
  { code: "hi", label: "हिन्दी" },
];

const CURRENCIES = [
  { code: "USD", name: "United States Dollar", symbol: "$" },
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "AED", name: "United Arab Emirates Dirham", symbol: "AED" },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼" },
  { code: "THB", name: "Thai Baht", symbol: "฿" },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "ZAR", name: "South African Rand", symbol: "R" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$" },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "KD" },
  { code: "QAR", name: "Qatari Riyal", symbol: "QR" },
  { code: "BHD", name: "Bahraini Dinar", symbol: "BD" },
  { code: "OMR", name: "Omani Rial", symbol: "OMR" },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦" },
  { code: "KES", name: "Kenyan Shilling", symbol: "KSh" },
  { code: "GHS", name: "Ghanaian Cedi", symbol: "₵" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
];

export function HeaderClient() {
  const pathname = usePathname();
  const router = useRouter();
  const { language, currency, setGeo } = useGeoStore();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  
  // Preference state
  const [preferenceOpen, setPreferenceOpen] = useState(false);
  const [tempLanguage, setTempLanguage] = useState(language);
  const [tempCurrency, setTempCurrency] = useState(currency || "USD");

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent background scrolling when overlay menus/modals are open on mobile
  useEffect(() => {
    if (mobileMenuOpen || scannerOpen || preferenceOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, scannerOpen, preferenceOpen]);

  useEffect(() => {
    if (preferenceOpen) {
      setTempLanguage(language);
      setTempCurrency(currency || "USD");
    }
  }, [preferenceOpen, language, currency]);

  const handleApplyPreferences = () => {
    const selectedCurrencyObj = CURRENCIES.find(c => c.code === tempCurrency);
    const symbol = selectedCurrencyObj ? selectedCurrencyObj.symbol : "$";
    setGeo({ language: tempLanguage, currency: tempCurrency, symbol });
    setPreferenceOpen(false);
  };
  
  // Navigation Items
  const navLinks = [
    { name: t("nav.home") || "Home", href: "/" },
    { name: t("nav.about") || "About", href: "/about" },
    { name: t("nav.apply") || "Apply now", href: "/apply-now" },
    { name: t("nav.pricing") || "Plans & Pricing", href: "/pricing" },
    { name: t("nav.countryGuides") || "Country Guides", href: "/country-guides" },
    { name: t("nav.faq") || "FAQs", href: "/faq" },
    { name: t("nav.contact") || "Contact", href: "/contact" },
    { name: t("nav.blog") || "Blogs", href: "/blog" }
  ];

  // Helper to check if link is active
  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    if (href.startsWith("/#")) {
      return false; // hash links
    }
    return pathname?.startsWith(href);
  };
  return (
    <>
      {/* Main Navbar */}
      <header className="sticky top-0 z-50 w-full bg-[#0033cc] border-b border-white/5 shadow-lg shadow-black/10">
        <div className="container mx-auto flex h-[80px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0 relative group">
            <div className="relative h-14 w-14 transition-transform group-hover:scale-105 duration-200 bg-white rounded-full overflow-hidden shadow-md">
              <Image
                src="/images/dia-logo.png"
                alt="Driving International Association Logo"
                width={56}
                height={56}
                priority
                className="object-cover"
              />
            </div>
            <span className="absolute -right-3.5 top-1 text-white text-sm font-bold tracking-tighter opacity-80 group-hover:opacity-100 transition-opacity">™</span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative text-[14px] font-bold tracking-wide transition-all duration-200 hover:text-white pb-1.5 pt-1.5 ${
                    active ? "text-[#e20074]" : "text-white/80"
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#e20074] rounded-full" />
                  )}
                </Link>
              );
            })}

            {/* Know More link */}
            <Link
              href="/know-more"
              className={`relative text-[14px] font-bold tracking-wide transition-all duration-200 hover:text-white pb-1.5 pt-1.5 ${
                pathname?.startsWith("/know-more") ? "text-[#e20074]" : "text-white/80"
              }`}
            >
              Know More
              {pathname?.startsWith("/know-more") && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#e20074] rounded-full" />
              )}
            </Link>
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Authenticated Dashboard/User buttons or Sign In dropdown */}
            <DesktopAuth />

            {/* Preference Setting Trigger Button */}
            <button
              onClick={() => setPreferenceOpen(true)}
              className="relative flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-[12px] px-2.5 py-2 sm:px-3.5 text-white transition-all cursor-pointer notranslate group"
            >
              <Globe className="w-3.5 h-3.5 text-white/85 shrink-0" />
              <span className="font-black text-[10px] sm:text-xs uppercase">{mounted ? `${language} / ${currency || "USD"}` : "en / USD"}</span>
            </button>

            {/* Outlined Verify IDP CTA Button */}
            <button
              onClick={() => setScannerOpen(true)}
              className="border border-white/80 rounded-[12px] px-2.5 py-2 sm:px-5 sm:py-2.5 text-white text-xs md:text-sm font-black flex items-center hover:bg-white/10 hover:border-white transition-all duration-250 cursor-pointer shadow-sm tracking-wide"
            >
              <QrCode className="w-3.5 h-3.5 mr-1 sm:hidden" />
              <span>Verify<span className="hidden sm:inline"> IDP</span></span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 sm:ml-2.5 transition-transform group-hover:translate-x-1 hidden sm:inline" />
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-white/90 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[80px] z-40 bg-[#0033cc]/98 backdrop-blur-lg flex flex-col px-6 pt-8 pb-24 overflow-y-auto border-t border-white/5 animate-fade-in">
            <nav className="flex flex-col gap-6 text-base font-bold text-white/80">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-lg transition-colors flex items-center justify-between ${
                      active ? "text-[#e20074]" : "hover:text-white"
                    }`}
                  >
                    <span>{link.name}</span>
                    {active && <span className="w-2.5 h-2.5 rounded-full bg-[#e20074]" />}
                  </Link>
                );
              })}
              {/* Know More link for mobile */}
              <Link
                href="/know-more"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-lg transition-colors flex items-center justify-between ${
                  pathname?.startsWith("/know-more") ? "text-[#e20074]" : "hover:text-white"
                }`}
              >
                <span>Know More</span>
                {pathname?.startsWith("/know-more") && <span className="w-2.5 h-2.5 rounded-full bg-[#e20074]" />}
              </Link>
            </nav>

            {/* Mobile Preference Settings Trigger */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setPreferenceOpen(true);
              }}
              className="mt-6 flex items-center justify-between border border-white/10 rounded-xl p-4 bg-white/5 text-white/80 font-bold text-sm hover:bg-white/10 transition-all cursor-pointer notranslate"
            >
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-white/60" />
                Preferences
              </span>
              <span className="text-white font-black uppercase text-xs bg-white/10 rounded-lg px-2 py-1">
                {mounted ? `${language} / ${currency || "USD"}` : "en / USD"}
              </span>
            </button>

            <div className="mt-auto border-t border-white/10 pt-8 flex flex-col gap-3">
              <MobileAuth onCloseMobile={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}
      </header>

      {/* Floating QR Scanner Modal */}
      {scannerOpen && (
        <QrScannerModal
          isOpen={scannerOpen}
          onClose={() => setScannerOpen(false)}
        />
      )}

      {/* Preference Settings Modal */}
      {preferenceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 py-6 notranslate">
          <div className="relative w-full max-w-[360px] overflow-hidden bg-white rounded-2xl shadow-2xl animate-fade-in text-navy p-6 space-y-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-1">
              <h2 className="font-sora text-base font-black tracking-wide text-navy">Preference setting</h2>
              <button
                onClick={() => setPreferenceOpen(false)}
                className="p-1 text-slate-400 hover:text-navy rounded-full hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4">
              {/* Select Language */}
              <div className="flex flex-col gap-2 relative">
                <label className="text-xs font-semibold text-slate-500 tracking-wide">Select language</label>
                <select
                  value={tempLanguage}
                  onChange={(e) => setTempLanguage(e.target.value)}
                  className="w-full bg-white border border-blue/30 text-navy font-semibold text-sm rounded-xl p-3 pr-10 outline-none focus:border-blue transition-all appearance-none cursor-pointer hover:border-blue/50"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 bottom-[14px] pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>

              {/* Select Currency */}
              <div className="flex flex-col gap-2 relative">
                <label className="text-xs font-semibold text-slate-500 tracking-wide">Select currency</label>
                <select
                  value={tempCurrency}
                  onChange={(e) => setTempCurrency(e.target.value)}
                  className="w-full bg-white border border-blue/30 text-navy font-semibold text-sm rounded-xl p-3 pr-10 outline-none focus:border-blue transition-all appearance-none cursor-pointer hover:border-blue/50"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} - {c.name} ({c.symbol})
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 bottom-[14px] pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <button
              onClick={handleApplyPreferences}
              className="w-full bg-[#10b981] hover:bg-[#059669] text-white font-sora font-black text-sm py-3.5 mt-2 rounded-xl transition-all duration-200 shadow-md shadow-emerald-500/20 hover:scale-[1.02] cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </>
  );
}
