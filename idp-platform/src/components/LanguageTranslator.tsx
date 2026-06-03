"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useGeoStore } from "@/store/geoStore";

// ── sessionStorage guard key ────────────────────────────────────────────────
// Set BEFORE a reload-to-reset-English. Cleared immediately on next load.
// Breaks the reload loop while still allowing one intentional reload when the
// user explicitly switches back from a translated language to EN.
const RESET_GUARD_KEY = "idp_lang_reset_done";

const setCookie = (name: string, value: string) => {
  const hostname = window.location.hostname;
  const base = `${name}=${value}; path=/; max-age=31536000`;
  document.cookie = base;
  document.cookie = `${base}; domain=${hostname}`;
  document.cookie = `${base}; domain=.${hostname}`;
};

const deleteCookie = (name: string) => {
  const hostname = window.location.hostname;
  const base = `${name}=; path=/; max-age=-99999999`;
  document.cookie = base;
  document.cookie = `${base}; domain=${hostname}`;
  document.cookie = `${base}; domain=.${hostname}`;
};

const getCookie = (name: string) => {
  if (typeof document === "undefined") return null;
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i].trim();
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

// Switch Google Translate language in-place.
// Tries the hidden combo select first, falls back to doGTranslate().
function applyGoogleTranslate(lang: string, attempt = 0) {
  if (attempt > 15) return;

  const select = document.querySelector("select.goog-te-combo") as HTMLSelectElement | null;
  if (select) {
    select.value = lang === "en" ? "" : lang;
    select.dispatchEvent(new Event("change"));
    return;
  }

  const win = window as any;
  if (typeof win.doGTranslate === "function") {
    win.doGTranslate(lang === "en" ? "en|en" : `en|${lang}`);
    return;
  }

  // GT not ready yet — retry
  setTimeout(() => applyGoogleTranslate(lang, attempt + 1), 400);
}

// Force GT to re-translate the page content. Needed after React re-renders
// new DOM nodes (e.g. client components, tab switches) that GT hasn't seen.
function retranslateCurrentPage(lang: string) {
  const win = window as any;
  try {
    // Method 1: fire change event on the combo select
    const select = document.querySelector("select.goog-te-combo") as HTMLSelectElement | null;
    if (select) {
      select.value = lang === "en" ? "" : lang;
      select.dispatchEvent(new Event("change"));
      return;
    }
    // Method 2: doGTranslate
    if (typeof win.doGTranslate === "function") {
      win.doGTranslate(`en|${lang}`);
      return;
    }
    // Method 3: trigger the GT element directly
    if (win.google?.translate?.TranslateElement) {
      const el = document.getElementById("google_translate_element");
      if (el) {
        win.googleTranslateElementInit?.();
      }
    }
  } catch (e) {
    // ignore
  }
}

export function LanguageTranslator() {
  const { language } = useGeoStore();
  const [hydrated, setHydrated] = useState(false);
  const gtInitialized = useRef(false);
  const pathname = usePathname();

  // Wait for Zustand persist to load the real stored language before doing anything.
  useEffect(() => {
    if (useGeoStore.persist.hasHydrated()) {
      setHydrated(true);
    } else {
      const unsub = useGeoStore.persist.onFinishHydration(() => setHydrated(true));
      return unsub;
    }
  }, []);

  // Initialize Google Translate script once after hydration.
  useEffect(() => {
    if (!hydrated || gtInitialized.current) return;
    gtInitialized.current = true;

    (window as any).googleTranslateElementInit = () => {
      new (window as any).google.translate.TranslateElement(
        { pageLanguage: "en", autoDisplay: false },
        "google_translate_element"
      );
    };

    if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      document.body.appendChild(script);
    }
  }, [hydrated]);

  // Apply language change whenever the stored language changes.
  useEffect(() => {
    if (!hydrated) return;

    if (language && language !== "en") {
      // ── Switch to a non-English language ───────────────────────────────────
      setCookie("googtrans", `/en/${language}`);
      const timer = setTimeout(() => applyGoogleTranslate(language), 150);
      return () => clearTimeout(timer);
    } else {
      // ── Switch BACK to English ─────────────────────────────────────────────
      // Google Translate deeply transforms the DOM; the only reliable way to
      // restore original English is a page reload. However GT also injects
      // `.translated-ltr` on init (even with autoDisplay:false), so a naive
      // reload check always fires. The sessionStorage flag breaks that loop:
      // we set it BEFORE reloading, detect it on the next load, then clear it.

      deleteCookie("googtrans");

      const justReset = sessionStorage.getItem(RESET_GUARD_KEY);
      if (justReset) {
        // We already reloaded once to reset — skip further reloads.
        sessionStorage.removeItem(RESET_GUARD_KEY);
        return;
      }

      const isTranslated =
        document.documentElement.classList.contains("translated-ltr") ||
        document.documentElement.classList.contains("translated-rtl") ||
        document.body.classList.contains("translated-ltr") ||
        document.body.classList.contains("translated-rtl") ||
        !!getCookie("googtrans");

      if (isTranslated) {
        // Set the guard then do one reload to restore original English DOM.
        sessionStorage.setItem(RESET_GUARD_KEY, "1");
        window.location.reload();
      } else {
        // Already English — ping GT to be sure.
        const timer = setTimeout(() => applyGoogleTranslate("en"), 150);
        return () => clearTimeout(timer);
      }
    }
  }, [language, hydrated]);

  // Re-apply translation after every client-side route change.
  // React re-renders new DOM on navigation; GT has no MutationObserver by
  // default, so newly rendered nodes (e.g. LegalContent clauses, HomeClient
  // sections) remain in English until we explicitly tell GT to re-scan.
  useEffect(() => {
    if (!hydrated || !language || language === "en") return;

    // Give React time to commit the new page's DOM before re-translating
    const timer = setTimeout(() => retranslateCurrentPage(language), 600);
    return () => clearTimeout(timer);
  }, [pathname, hydrated, language]);

  return (
    <>
      <div id="google_translate_element" style={{ display: "none" }} />
      <style jsx global>{`
        .skiptranslate { display: none !important; }
        body { top: 0px !important; }
        #goog-gt-tt { display: none !important; }
        .goog-te-banner-frame { display: none !important; }
        .goog-tooltip,
        .goog-tooltip:hover { display: none !important; }
        .goog-text-highlight {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
}
