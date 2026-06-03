"use client";

import { useEffect, useRef, useState } from "react";
import { useGeoStore } from "@/store/geoStore";

// ── sessionStorage guard key ────────────────────────────────────────────────
// Set BEFORE a reload-to-reset-English. Cleared immediately on the next load.
// This single flag breaks the reload loop while still allowing one intentional
// reload when the user explicitly switches back from a translated language to EN.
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
  if (attempt > 12) return;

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

export function LanguageTranslator() {
  const { language } = useGeoStore();
  const [hydrated, setHydrated] = useState(false);
  const gtInitialized = useRef(false);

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
      // restore English is a page reload. However, GT also injects the class
      // `.translated-ltr` on init (even with autoDisplay:false), so a naive
      // reload check would loop forever.
      //
      // Solution: write a sessionStorage flag BEFORE reloading. On the next
      // load we detect the flag, clear it, and skip the reload. This allows
      // exactly one intentional reload while permanently breaking the loop.

      deleteCookie("googtrans");

      const justReset = sessionStorage.getItem(RESET_GUARD_KEY);
      if (justReset) {
        // We already reloaded once to reset — do NOT reload again.
        sessionStorage.removeItem(RESET_GUARD_KEY);
        return;
      }

      // Check whether the page is currently showing translated content.
      const isTranslated =
        document.documentElement.classList.contains("translated-ltr") ||
        document.documentElement.classList.contains("translated-rtl") ||
        document.body.classList.contains("translated-ltr") ||
        document.body.classList.contains("translated-rtl") ||
        !!getCookie("googtrans");

      if (isTranslated) {
        // Set the guard flag then reload once to restore original English DOM.
        sessionStorage.setItem(RESET_GUARD_KEY, "1");
        window.location.reload();
      } else {
        // Page is already English — just ping GT to be sure.
        const timer = setTimeout(() => applyGoogleTranslate("en"), 150);
        return () => clearTimeout(timer);
      }
    }
  }, [language, hydrated]);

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
