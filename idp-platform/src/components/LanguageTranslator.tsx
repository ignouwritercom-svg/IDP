"use client";

import { useEffect, useRef, useState } from "react";
import { useGeoStore } from "@/store/geoStore";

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

// Switch Google Translate language in-place — no page reload.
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

  // Apply language change in-place whenever the stored language changes.
  // Cookie is updated for persistence; doGTranslate / combo-select handles
  // the current page — zero reloads, zero white flashes.
  useEffect(() => {
    if (!hydrated) return;

    if (language && language !== "en") {
      setCookie("googtrans", `/en/${language}`);
      const timer = setTimeout(() => applyGoogleTranslate(language), 150);
      return () => clearTimeout(timer);
    } else {
      const hasGoogtransCookie = !!getCookie("googtrans");
      const isTranslated =
        document.documentElement.classList.contains("translated-ltr") ||
        document.documentElement.classList.contains("translated-rtl") ||
        document.body.classList.contains("translated-ltr") ||
        document.body.classList.contains("translated-rtl");

      deleteCookie("googtrans");

      if (hasGoogtransCookie || isTranslated) {
        window.location.reload();
      } else {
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
