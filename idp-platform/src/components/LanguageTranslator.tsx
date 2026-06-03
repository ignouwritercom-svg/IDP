"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useGeoStore } from "@/store/geoStore";

const RESET_GUARD = "idp_en_reset";

/* ─── Cookie helpers ────────────────────────────────────────────────────── */
const setGTCookie = (lang: string) => {
  const h = window.location.hostname;
  const val = `/en/${lang}`;
  const base = `googtrans=${val}; path=/; max-age=31536000`;
  document.cookie = base;
  document.cookie = `${base}; domain=${h}`;
  document.cookie = `${base}; domain=.${h}`;
};

const clearGTCookie = () => {
  const h = window.location.hostname;
  const base = `googtrans=; path=/; max-age=0`;
  document.cookie = base;
  document.cookie = `${base}; domain=${h}`;
  document.cookie = `${base}; domain=.${h}`;
  // Also try expires-based deletion
  const exp = `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  document.cookie = exp;
  document.cookie = `${exp}; domain=${h}`;
  document.cookie = `${exp}; domain=.${h}`;
};

const getGTCookie = () => {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  return match ? match[1] : null;
};

/* ─── GT helpers ────────────────────────────────────────────────────────── */
function applyGT(lang: string, attempt = 0) {
  if (attempt > 15) return;
  const select = document.querySelector("select.goog-te-combo") as HTMLSelectElement | null;
  if (select) {
    select.value = lang === "en" ? "" : lang;
    select.dispatchEvent(new Event("change"));
    return;
  }
  const w = window as any;
  if (typeof w.doGTranslate === "function") {
    w.doGTranslate(lang === "en" ? "en|en" : `en|${lang}`);
    return;
  }
  setTimeout(() => applyGT(lang, attempt + 1), 400);
}

function isPageTranslated() {
  return (
    document.documentElement.classList.contains("translated-ltr") ||
    document.documentElement.classList.contains("translated-rtl") ||
    document.body.classList.contains("translated-ltr") ||
    document.body.classList.contains("translated-rtl")
  );
}

/* ─── Component ─────────────────────────────────────────────────────────── */
export function LanguageTranslator() {
  const { language } = useGeoStore();
  const [hydrated, setHydrated] = useState(false);
  const gtReady = useRef(false);
  const pathname = usePathname();

  /* Wait for Zustand persist hydration */
  useEffect(() => {
    if (useGeoStore.persist.hasHydrated()) {
      setHydrated(true);
    } else {
      const unsub = useGeoStore.persist.onFinishHydration(() => setHydrated(true));
      return unsub;
    }
  }, []);

  /* Inject GT script once */
  useEffect(() => {
    if (!hydrated || gtReady.current) return;
    gtReady.current = true;
    (window as any).googleTranslateElementInit = () => {
      new (window as any).google.translate.TranslateElement(
        { pageLanguage: "en", autoDisplay: false },
        "google_translate_element"
      );
    };
    if (!document.getElementById("gt-script")) {
      const s = document.createElement("script");
      s.id = "gt-script";
      s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      document.body.appendChild(s);
    }
  }, [hydrated]);

  /* Language change handler */
  useEffect(() => {
    if (!hydrated) return;

    if (language && language !== "en") {
      /* ── Switch TO non-English ── */
      setGTCookie(language);
      const t = setTimeout(() => applyGT(language), 200);
      return () => clearTimeout(t);
    }

    /* ── Switch BACK to English ── */
    clearGTCookie();

    // If we just did a reload to reset English, stop here (guard prevents loop)
    if (sessionStorage.getItem(RESET_GUARD)) {
      sessionStorage.removeItem(RESET_GUARD);
      return;
    }

    if (!isPageTranslated() && !getGTCookie()) {
      // Page is already English — nothing to do
      return;
    }

    // Try in-place reset first (works when GT combo select exists)
    const select = document.querySelector("select.goog-te-combo") as HTMLSelectElement | null;
    if (select) {
      select.value = "";
      select.dispatchEvent(new Event("change"));
      // Verify it worked after 1.2s; reload only if still translated
      const check = setTimeout(() => {
        if (isPageTranslated() || getGTCookie()) {
          sessionStorage.setItem(RESET_GUARD, "1");
          window.location.reload();
        }
      }, 1200);
      return () => clearTimeout(check);
    }

    const w = window as any;
    if (typeof w.doGTranslate === "function") {
      w.doGTranslate("en|en");
      const check = setTimeout(() => {
        if (isPageTranslated() || getGTCookie()) {
          sessionStorage.setItem(RESET_GUARD, "1");
          window.location.reload();
        }
      }, 1200);
      return () => clearTimeout(check);
    }

    // GT not initialized yet — reload is the only option
    sessionStorage.setItem(RESET_GUARD, "1");
    window.location.reload();
  }, [language, hydrated]);

  /* Re-apply translation after client-side navigation */
  useEffect(() => {
    if (!hydrated || !language || language === "en") return;
    const t = setTimeout(() => applyGT(language), 700);
    return () => clearTimeout(t);
  }, [pathname, hydrated, language]);

  return (
    <>
      <div id="google_translate_element" style={{ display: "none" }} />
      <style jsx global>{`
        .skiptranslate { display: none !important; }
        body { top: 0px !important; position: static !important; }
        body.translated-ltr, body.translated-rtl {
          top: 0px !important;
          position: static !important;
        }
        #goog-gt-tt { display: none !important; }
        .goog-te-banner-frame { display: none !important; }
        .goog-tooltip, .goog-tooltip:hover { display: none !important; }
        .goog-text-highlight {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
}
