"use client";

import { useState, useEffect, useRef } from "react";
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

import {
  X,
  ArrowRight,
  Menu,
  Camera,
  Upload,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  QrCode,
  LayoutDashboard,
  Globe,
  Users,
  Briefcase,
  ChevronDown,
  UserCircle2,
} from "lucide-react";
import type { Html5Qrcode } from "html5-qrcode";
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const isDev = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    const hasSession = document.cookie.includes("__session") || isDev;
    setIsLoggedIn(hasSession);
  }, []);

  const pathname = usePathname();
  const router = useRouter();
  const { language, currency, setGeo } = useGeoStore();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [signInDropdownOpen, setSignInDropdownOpen] = useState(false);
  const signInDropdownRef = useRef<HTMLDivElement>(null);
  const [knowMoreOpen, setKnowMoreOpen] = useState(false);
  const [pagesGrouped, setPagesGrouped] = useState<Record<string, { id: string; title: string; slug: string }[]>>({});
  const [pagesLoaded, setPagesLoaded] = useState(false);
  const knowMoreRef = useRef<HTMLDivElement>(null);

  // Fetch pages for Know More dropdown
  const fetchKnowMorePages = async () => {
    if (pagesLoaded) return;
    try {
      const res = await fetch("/api/pages");
      const data = await res.json();
      setPagesGrouped(data.grouped || {});
      setPagesLoaded(true);
    } catch { setPagesLoaded(true); }
  };

  // Close sign-in dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (signInDropdownRef.current && !signInDropdownRef.current.contains(e.target as Node)) {
        setSignInDropdownOpen(false);
      }
      if (knowMoreRef.current && !knowMoreRef.current.contains(e.target as Node)) {
        setKnowMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  // Preference state
  const [preferenceOpen, setPreferenceOpen] = useState(false);
  const [tempLanguage, setTempLanguage] = useState(language);
  const [tempCurrency, setTempCurrency] = useState(currency || "USD");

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
  
  // Scanner state
  const [activeTab, setActiveTab] = useState<"camera" | "upload" | "manual">("manual");
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    id?: string;
    fullName?: string;
    idpNumber?: string;
    error?: string;
  } | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [manualQuery, setManualQuery] = useState("");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // QR scanner instance ref
  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Play browser synthesizer beep for a premium scan sound
  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      console.warn("Audio Context not supported or allowed", e);
    }
  };

  // Navigation Items
  const navLinks = [
    { name: t("nav.home") || "Home", href: "/" },
    { name: t("nav.about") || "About", href: "/about" },
    { name: t("nav.apply") || "Apply now", href: "/apply-now" },
    { name: t("nav.pricing") || "Plans & Pricing", href: "/pricing" },
    { name: t("nav.countries") || "IDP Countries", href: "/idp" },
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

  // Close scanner and cleanup camera
  const closeScanner = async () => {
    setScannerOpen(false);
    setScanResult(null);
    setCameraError(null);
    setManualQuery("");
    
    if (html5QrcodeRef.current) {
      if (html5QrcodeRef.current.isScanning) {
        try {
          await html5QrcodeRef.current.stop();
        } catch (e) {
          console.error("Error stopping scanner", e);
        }
      }
      html5QrcodeRef.current = null;
    }
  };

  // Handle successful QR code decode
  const handleScanSuccess = async (decodedText: string) => {
    playSuccessSound();
    
    // Stop camera immediately
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop();
      } catch (e) {
        console.error("Error stopping camera on success", e);
      }
    }

    validateIDP(decodedText);
  };

  // Validate ID/IDP number with backend API
  const validateIDP = async (queryStr: string) => {
    setIsValidating(true);
    setScanResult(null);

    try {
      const response = await fetch(`/api/verify?query=${encodeURIComponent(queryStr)}`);
      const data = await response.json();

      if (data.success) {
        setScanResult({
          success: true,
          id: data.id,
          fullName: data.fullName,
          idpNumber: data.idpNumber || "Pending"
        });

        // Trigger redirect to detailed verify page after showing success for 1.8 seconds
        setTimeout(() => {
          closeScanner();
          router.push(`/verify/${data.id}`);
        }, 1800);
      } else {
        setScanResult({
          success: false,
          error: data.error || "This IDP permit could not be verified in our registry."
        });
      }
    } catch (err) {
      setScanResult({
        success: false,
        error: "Network validation error. Please try again."
      });
    } finally {
      setIsValidating(false);
    }
  };

  // Initialize Camera Scanner when scanner modal opens & camera tab is selected
  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      if (!scannerOpen || activeTab !== "camera") return;

      // Small delay to ensure the div is fully rendered in DOM
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (!active) return;

      const elementId = "dia-qr-reader";
      const qrReaderDiv = document.getElementById(elementId);
      if (!qrReaderDiv) return;

      try {
        setCameraError(null);
        const { Html5Qrcode: Html5QrcodeClass } = await import("html5-qrcode");
        const html5Qrcode = new Html5QrcodeClass(elementId);
        html5QrcodeRef.current = html5Qrcode;

        await html5Qrcode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.7;
              return { width: size, height: size };
            }
          },
          handleScanSuccess,
          () => {
            // Ignore frame scan failures to avoid noisy logs
          }
        );
      } catch (err: any) {
        console.error("Camera startup failed:", err);
        setCameraError(
          err?.message || "Could not access camera. Please allow camera permissions or upload an image."
        );
      }
    };

    if (scannerOpen && activeTab === "camera") {
      startCamera();
    }

    return () => {
      active = false;
      if (html5QrcodeRef.current) {
        const scanner = html5QrcodeRef.current;
        if (scanner.isScanning) {
          scanner.stop().catch((e) => console.error("Error stopping scanner in cleanup", e));
        }
        html5QrcodeRef.current = null;
      }
    };
  }, [scannerOpen, activeTab]);

  // Handle Drag Events for QR File Uploader
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle QR File Drop/Upload
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processQRImage(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processQRImage(e.target.files[0]);
    }
  };

  const processQRImage = async (file: File) => {
    setIsValidating(true);
    setScanResult(null);

    try {
      const { Html5Qrcode: Html5QrcodeClass } = await import("html5-qrcode");
      const html5Qrcode = new Html5QrcodeClass("dia-qr-file-detector");
      const decodedText = await html5Qrcode.scanFile(file, true);
      playSuccessSound();
      validateIDP(decodedText);
    } catch (err) {
      setScanResult({
        success: false,
        error: "Failed to read QR Code from this image. Please upload a clear image of the QR Code."
      });
      setIsValidating(false);
    }
  };

  // Handle manual input search
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    validateIDP(manualQuery.trim());
  };

  return (
    <>
      {/* Dynamic Keyframe Injection for Scanning Lasers */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes scan-line-move {
            0% { top: 4%; }
            50% { top: 96%; }
            100% { top: 4%; }
          }
          .animate-laser {
            animation: scan-line-move 2.2s infinite ease-in-out;
          }
          @keyframes radar-pulse {
            0% { transform: scale(0.95); opacity: 0.3; }
            50% { transform: scale(1.05); opacity: 0.7; }
            100% { transform: scale(0.95); opacity: 0.3; }
          }
          .animate-radar {
            animation: radar-pulse 3s infinite ease-in-out;
          }
          /* Hide HTML5 QR Code's default white box border and gray shading canvas overlay */
          #dia-qr-reader canvas {
            display: none !important;
          }
          /* Remove default borders and background injected by HTML5 QR Code */
          #dia-qr-reader {
            border: none !important;
            background: transparent !important;
          }
          #dia-qr-reader__scan_region {
            background: transparent !important;
          }
        `
      }} />

      {/* Main Navbar */}
      <header className="sticky top-0 z-50 w-full bg-[#0033cc] border-b border-white/5 shadow-lg shadow-black/10">
        <div className="container mx-auto flex h-[80px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0 relative group">
            <div className="relative h-14 w-14 transition-transform group-hover:scale-105 duration-200 bg-white rounded-full overflow-hidden shadow-md">
              <Image
                src="/images/dia-logo.png"
                alt="Driving International Association Logo"
                fill
                sizes="56px"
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

            {/* Know More mega-dropdown */}
            <div
              ref={knowMoreRef}
              className="relative"
              onMouseEnter={() => { setKnowMoreOpen(true); fetchKnowMorePages(); }}
              onMouseLeave={() => setKnowMoreOpen(false)}
            >
              <button
                onClick={() => { setKnowMoreOpen((v) => !v); fetchKnowMorePages(); }}
                className={`relative text-[14px] font-bold tracking-wide transition-all duration-200 hover:text-white pb-1.5 pt-1.5 flex items-center gap-1 ${
                  pathname?.startsWith("/know-more") ? "text-[#e20074]" : "text-white/80"
                }`}
              >
                Know More
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${knowMoreOpen ? "rotate-180" : ""}`} />
                {pathname?.startsWith("/know-more") && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#e20074] rounded-full" />
                )}
              </button>

              {knowMoreOpen && (
                <div className="absolute left-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-border-custom z-50 overflow-hidden w-[560px] max-h-[420px] overflow-y-auto">
                  {/* Header */}
                  <div className="flex items-center justify-between px-5 py-3 border-b border-border-custom bg-navy">
                    <div>
                      <p className="font-sora font-black text-white text-sm">Know More</p>
                      <p className="text-white/60 text-[10px] font-bold">Expert guides & resources</p>
                    </div>
                    <Link
                      href="/know-more"
                      onClick={() => setKnowMoreOpen(false)}
                      className="text-[10px] font-black text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      View All →
                    </Link>
                  </div>

                  {Object.keys(pagesGrouped).length === 0 && (
                    <div className="px-5 py-8 text-center text-muted text-xs font-bold">
                      {pagesLoaded ? "No pages published yet." : "Loading…"}
                    </div>
                  )}

                  {/* Category columns */}
                  <div className="grid grid-cols-2 gap-0 divide-x divide-border-custom">
                    {Object.entries(pagesGrouped).map(([cat, catPages]) => {
                      const icons: Record<string, string> = {
                        "Transport & Licensing": "🚗",
                        "Road Safety": "🛡️",
                        "Travel Guides": "✈️",
                        "Legal & Compliance": "⚖️",
                        "IDP Resources": "📋",
                        "General": "🌐",
                      };
                      return (
                        <div key={cat} className="p-4">
                          <p className="text-[9px] font-black text-muted uppercase tracking-widest mb-2 flex items-center gap-1">
                            <span>{icons[cat] ?? "📄"}</span> {cat}
                          </p>
                          <div className="space-y-1">
                            {catPages.map((page) => (
                              <Link
                                key={page.id}
                                href={`/${page.slug}`}
                                onClick={() => setKnowMoreOpen(false)}
                                className="block text-xs font-bold text-navy hover:text-blue hover:pl-1 transition-all py-1 leading-snug"
                              >
                                {page.title}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Authenticated Dashboard/User buttons or Sign In dropdown */}
            {isLoggedIn ? (
              <DesktopAuth />
            ) : (
              <div className="relative hidden md:block" ref={signInDropdownRef}>
                <button
                  onClick={() => setSignInDropdownOpen((v) => !v)}
                  className="flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 transition-all rounded-lg px-3.5 py-2 border border-white/10"
                >
                  Sign In
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${signInDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Menu */}
                {signInDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-border-custom overflow-hidden z-50 animate-fade-in">
                    <div className="px-4 pt-3 pb-2">
                      <p className="text-[9px] font-black text-muted uppercase tracking-wider">Sign in as</p>
                    </div>
                    {/* User/Traveler */}
                    <Link
                      href="/sign-in"
                      onClick={() => setSignInDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-bg-custom transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-blue/10 flex items-center justify-center shrink-0 group-hover:bg-blue/20 transition-colors">
                        <UserCircle2 className="w-4 h-4 text-blue" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-navy">Traveler / Customer</p>
                        <p className="text-[10px] text-muted font-bold">Manage your IDP applications</p>
                      </div>
                    </Link>
                    <div className="mx-4 border-t border-border-custom" />
                    {/* Partner */}
                    <Link
                      href="/partner"
                      onClick={() => setSignInDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-bg-custom transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-colors">
                        <Briefcase className="w-4 h-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-navy">Partner / Agent</p>
                        <p className="text-[10px] text-muted font-bold">Access partner dashboard & earnings</p>
                      </div>
                    </Link>
                    <div className="p-3 bg-bg-custom">
                      <Link
                        href="/apply-now"
                        onClick={() => setSignInDropdownOpen(false)}
                        className="block w-full text-center bg-navy text-white font-black text-xs py-2 rounded-xl hover:bg-blue transition-colors"
                      >
                        Apply for IDP →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Preference Setting Trigger Button */}
            <button
              onClick={() => setPreferenceOpen(true)}
              className="relative flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-[12px] px-2.5 py-2 sm:px-3.5 text-white transition-all cursor-pointer notranslate group"
            >
              <Globe className="w-3.5 h-3.5 text-white/85 shrink-0" />
              <span className="font-black text-[10px] sm:text-xs uppercase">{language} / {currency || "USD"}</span>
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
          <div className="lg:hidden fixed inset-0 top-[80px] z-40 bg-[#0033cc]/98 backdrop-blur-lg flex flex-col px-6 py-8 border-t border-white/5 animate-fade-in">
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
                {language} / {currency || "USD"}
              </span>
            </button>

            <div className="mt-auto border-t border-white/10 pt-8 flex flex-col gap-3">
              {isLoggedIn ? (
                <MobileAuth onCloseMobile={() => setMobileMenuOpen(false)} />
              ) : (
                <>
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-wider">Sign in as</p>
                  {/* User Sign In */}
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl px-4 py-3 transition-all"
                  >
                    <div className="w-8 h-8 rounded-xl bg-blue/20 flex items-center justify-center shrink-0">
                      <UserCircle2 className="w-4 h-4 text-blue-300" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white">Traveler / Customer</p>
                      <p className="text-[10px] text-white/50 font-bold">Manage IDP applications</p>
                    </div>
                  </Link>
                  {/* Partner Sign In */}
                  <Link
                    href="/partner"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-xl px-4 py-3 transition-all"
                  >
                    <div className="w-8 h-8 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
                      <Briefcase className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white">Partner / Agent</p>
                      <p className="text-[10px] text-white/50 font-bold">Access partner dashboard</p>
                    </div>
                  </Link>
                  {/* Apply CTA */}
                  <Link
                    href="/apply-now"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center font-bold text-white bg-green hover:bg-green-600 rounded-xl py-3 text-sm shadow-md"
                  >
                    Apply Now →
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Floating QR Scanner Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md px-4 py-6">
          <div className="relative w-full max-w-lg overflow-hidden bg-[#0d074b] border border-white/15 rounded-[28px] shadow-2xl animate-scale-up text-white">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-[#070233]">
              <div className="flex items-center gap-2.5">
                <QrCode className="w-5.5 h-5.5 text-[#e20074] animate-pulse" />
                <h2 className="font-sora text-lg font-black tracking-wide">IDP REGISTRY VERIFICATION</h2>
              </div>
              <button
                onClick={closeScanner}
                className="p-1.5 text-white/70 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-white/10 bg-[#0a0440]">
              <button
                onClick={() => { setActiveTab("manual"); setScanResult(null); }}
                className={`flex-1 py-3.5 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "manual"
                    ? "border-[#e20074] text-[#e20074] bg-white/5"
                    : "border-transparent text-white/60 hover:text-white"
                }`}
              >
                <Search className="w-4 h-4" />
                Manual Lookup
              </button>
              <button
                onClick={() => { setActiveTab("camera"); setScanResult(null); }}
                className={`flex-1 py-3.5 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "camera"
                    ? "border-[#e20074] text-[#e20074] bg-white/5"
                    : "border-transparent text-white/60 hover:text-white"
                }`}
              >
                <Camera className="w-4 h-4" />
                Live Camera
              </button>
              <button
                onClick={() => { setActiveTab("upload"); setScanResult(null); }}
                className={`flex-1 py-3.5 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "upload"
                    ? "border-[#e20074] text-[#e20074] bg-white/5"
                    : "border-transparent text-white/60 hover:text-white"
                }`}
              >
                <Upload className="w-4 h-4" />
                Upload Image
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6">
              
              {/* Validation Status Overlay */}
              {isValidating && (
                <div className="flex flex-col items-center justify-center py-14 space-y-4">
                  <div className="relative flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full border-4 border-white/10 border-t-[#e20074] animate-spin" />
                    <QrCode className="w-7 h-7 absolute text-[#e20074]" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-base text-white">Validating IDP Credentials...</p>
                    <p className="text-xs text-white/60 mt-1">Checking the international database records...</p>
                  </div>
                </div>
              )}

              {/* Validation Result Display */}
              {!isValidating && scanResult && (
                <div className="py-6 flex flex-col items-center text-center space-y-5">
                  {scanResult.success ? (
                    <>
                      <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-green-400" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-sora text-xl font-black text-green-400 uppercase">
                          ✅ VERIFIED LEGIT IDP
                        </h3>
                        <p className="text-sm font-bold text-white/95">
                          Authentic document found in DIA registry!
                        </p>
                        <div className="bg-[#0f1d40] border border-blue-500/20 rounded-2xl p-4 max-w-sm mx-auto space-y-2 text-left mt-2 shadow-inner">
                          <div className="flex justify-between text-xs">
                            <span className="text-white/60">Permit Holder:</span>
                            <span className="font-bold text-white">{scanResult.fullName}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-white/60">IDP Number:</span>
                            <span className="font-mono font-bold text-blue-400">{scanResult.idpNumber}</span>
                          </div>
                        </div>
                        <p className="text-[11px] text-white/50 animate-pulse mt-4">
                          Redirecting to full credential details page...
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                        <XCircle className="w-10 h-10 text-red-400" />
                      </div>
                      <div className="space-y-3">
                        <h3 className="font-sora text-xl font-black text-red-400 uppercase">
                          ❌ VERIFICATION FAILED
                        </h3>
                        <p className="text-sm text-white/80 max-w-sm leading-relaxed">
                          {scanResult.error}
                        </p>
                        <button
                          onClick={() => setScanResult(null)}
                          className="mt-2 bg-white/10 hover:bg-white/20 text-white border border-white/15 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Try Scanning Again
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* 1. Camera Scanning view */}
              {!isValidating && !scanResult && activeTab === "camera" && (
                <div className="flex flex-col items-center">
                  <div className="relative w-full aspect-square max-w-[280px] bg-black/40 rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center group shadow-inner">
                    {/* QR Code element mounted here */}
                    <div id="dia-qr-reader" className="w-full h-full object-cover [&_video]:object-cover" />
                    
                    {/* Floating Scanner Overlay Effects when scanning */}
                    {!cameraError && (
                      <>
                        {/* Shading surrounding the center target zone */}
                        <div className="absolute inset-0 bg-black/25 pointer-events-none" />
                        
                        {/* Target Scanning Box in the center */}
                        <div className="absolute w-[180px] h-[180px] border border-white/15 rounded-2xl pointer-events-none flex flex-col justify-between p-0 overflow-hidden bg-transparent">
                          {/* Laser Scan line restricted precisely inside the center box */}
                          <div className="absolute left-1 right-1 h-[2px] bg-green-400 shadow-[0_0_8px_2px_rgba(74,222,128,0.85)] animate-laser pointer-events-none" />
                        </div>
                        
                        {/* Scanning target corners around the center box */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="relative w-[186px] h-[186px]">
                            <div className="absolute top-0 left-0 w-5 h-5 border-t-[3px] border-l-[3px] border-[#e20074] rounded-tl-md" />
                            <div className="absolute top-0 right-0 w-5 h-5 border-t-[3px] border-r-[3px] border-[#e20074] rounded-tr-md" />
                            <div className="absolute bottom-0 left-0 w-5 h-5 border-b-[3px] border-l-[3px] border-[#e20074] rounded-bl-md" />
                            <div className="absolute bottom-0 right-0 w-5 h-5 border-b-[3px] border-r-[3px] border-[#e20074] rounded-br-md" />
                          </div>
                        </div>
                        
                        {/* Radar animated grid background */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(226,0,116,0.08)_0%,transparent_60%)] pointer-events-none animate-radar" />
                      </>
                    )}

                    {/* Camera Error Message */}
                    {cameraError && (
                      <div className="absolute inset-0 p-4 flex flex-col items-center justify-center text-center bg-slate-950/80 z-10 space-y-3">
                        <XCircle className="w-10 h-10 text-red-500" />
                        <p className="text-xs font-bold text-white/90 leading-relaxed">{cameraError}</p>
                        <button
                          onClick={() => setActiveTab("upload")}
                          className="bg-[#e20074] hover:bg-[#c10063] px-3.5 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors shadow"
                        >
                          Use File Upload
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {!cameraError && (
                    <p className="text-xs text-white/60 mt-4 text-center tracking-wide font-medium">
                      Place the QR code inside the green laser scanning guide.
                    </p>
                  )}
                </div>
              )}

              {/* 2. Drag & Drop File QR detector */}
              {!isValidating && !scanResult && activeTab === "upload" && (
                <div className="space-y-4">
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                      dragActive
                        ? "border-[#e20074] bg-[#e20074]/5"
                        : "border-white/20 hover:border-white/40 bg-white/2"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <Upload className="w-10 h-10 text-white/60 mb-3" />
                    <p className="text-sm font-bold">Drag and drop your QR Code image here</p>
                    <p className="text-xs text-white/50 mt-1">or click to browse local files</p>
                    <p className="text-[10px] text-white/40 mt-4">Supports PNG, JPG, JPEG formats</p>
                  </div>
                  
                  {/* Invisible div for html5-qrcode file scanning worker */}
                  <div id="dia-qr-file-detector" className="hidden" />
                </div>
              )}

              {/* 3. Manual ID registry lookup */}
              {!isValidating && !scanResult && activeTab === "manual" && (
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-wider text-white/70">
                      IDP PERMIT NUMBER / ID
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. DIA-5284917 or application ID"
                        value={manualQuery}
                        onChange={(e) => setManualQuery(e.target.value)}
                        className="w-full bg-black/30 border border-white/15 focus:border-[#e20074] focus:ring-1 focus:ring-[#e20074] rounded-xl pl-4 pr-11 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-all"
                        required
                      />
                      <button
                        type="submit"
                        className="absolute right-2 top-2 p-1.5 text-white/60 hover:text-white rounded-lg bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#e20074] hover:bg-[#c10063] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-colors shadow-lg shadow-[#e20074]/10 cursor-pointer"
                  >
                    SEARCH DIA REGISTRY
                  </button>
                </form>
              )}

            </div>
          </div>
        </div>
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
