"use client";

import { useEffect, useState } from "react";
import { useGeoStore } from "@/store/geoStore";

export function LanguageTranslator() {
  const { language } = useGeoStore();
  const [hydrated, setHydrated] = useState(false);

  // Don't act on language until Zustand persist has loaded the stored value.
  // Without this, the effect fires with the default 'en' before the persisted
  // language (e.g. 'ar') is ready, causing a cookie mismatch → reload → loop.
  useEffect(() => {
    if (useGeoStore.persist.hasHydrated()) {
      setHydrated(true);
    } else {
      const unsub = useGeoStore.persist.onFinishHydration(() => setHydrated(true));
      return unsub;
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    // Helper to set cookie
    const setCookie = (name: string, value: string, days?: number) => {
      let expires = "";
      if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
      }
      document.cookie = name + "=" + (value || "") + expires + "; path=/";
      const hostname = window.location.hostname;
      document.cookie = name + "=" + (value || "") + expires + "; path=/; domain=" + hostname;
      document.cookie = name + "=" + (value || "") + expires + "; path=/; domain=." + hostname;
    };

    // Helper to delete cookie
    const deleteCookie = (name: string) => {
      document.cookie = name + '=; Max-Age=-99999999; path=/;';
      const hostname = window.location.hostname;
      document.cookie = name + '=; Max-Age=-99999999; path=/; domain=' + hostname;
      document.cookie = name + '=; Max-Age=-99999999; path=/; domain=.' + hostname;
    };

    // Helper to read cookie
    const getCookie = (name: string) => {
      const nameEQ = name + "=";
      const ca = document.cookie.split(';');
      for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
      }
      return null;
    };

    const currentCookie = getCookie("googtrans");
    const targetCookie = language && language !== "en" ? `/en/${language}` : null;

    if (currentCookie !== targetCookie) {
      if (targetCookie) {
        setCookie("googtrans", targetCookie);
      } else {
        deleteCookie("googtrans");
      }
      window.location.reload();
      return;
    }

    // Initialize Google Translate element
    const initGoogleTranslate = () => {
      if (!(window as any).googleTranslateElementInit) {
        (window as any).googleTranslateElementInit = () => {
          new (window as any).google.translate.TranslateElement(
            {
              pageLanguage: "en",
              autoDisplay: false,
              layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
            },
            "google_translate_element"
          );
        };
      }

      // Check if script is already added
      const existingScript = document.getElementById("google-translate-script");
      if (!existingScript) {
        const addScript = document.createElement("script");
        addScript.setAttribute("src", "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit");
        addScript.setAttribute("id", "google-translate-script");
        document.body.appendChild(addScript);
      }
    };

    initGoogleTranslate();
  }, [language, hydrated]);

  return (
    <>
      <div id="google_translate_element" style={{ display: "none" }} />
      <style jsx global>{`
        .skiptranslate {
          display: none !important;
        }
        body {
          top: 0px !important;
        }
        #goog-gt-tt {
          display: none !important;
        }
        .goog-te-banner-frame {
          display: none !important;
        }
        .goog-tooltip {
          display: none !important;
        }
        .goog-tooltip:hover {
          display: none !important;
        }
        .goog-text-highlight {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
}
