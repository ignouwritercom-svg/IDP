"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Cookie consent banner + Google Consent Mode v2 updates.
 *
 * - layout.tsx sets every non-essential Google consent signal to "denied" by default.
 * - Nothing non-essential runs until the visitor chooses. The choice is stored in
 *   localStorage and re-applied on every page load.
 * - "Cookie settings" in the footer re-opens this banner (window event below).
 * - Microsoft Clarity is only loaded after analytics consent (not in layout.tsx any more).
 */
const STORAGE_KEY = "dia_cookie_consent_v1";
export const OPEN_COOKIE_SETTINGS_EVENT = "dia:open-cookie-settings";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

interface Consent {
  analytics: boolean;
  marketing: boolean;
}

function gtag(..._args: unknown[]) {
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // Google tags require the `arguments` object itself (not an array) on the dataLayer.
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

function readStored(): Consent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { analytics: !!parsed.analytics, marketing: !!parsed.marketing };
  } catch {
    return null;
  }
}

function loadClarity() {
  if (!CLARITY_ID || document.getElementById("clarity-tracking")) return;
  const s = document.createElement("script");
  s.id = "clarity-tracking";
  s.async = true;
  s.text = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`;
  document.head.appendChild(s);
}

function applyConsent(c: Consent) {
  gtag("consent", "update", {
    analytics_storage: c.analytics ? "granted" : "denied",
    ad_storage: c.marketing ? "granted" : "denied",
    ad_user_data: c.marketing ? "granted" : "denied",
    ad_personalization: c.marketing ? "granted" : "denied",
  });
  if (c.analytics) loadClarity();
}

export function CookieConsent() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [customising, setCustomising] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const stored = readStored();
    if (stored) {
      setAnalytics(stored.analytics);
      setMarketing(stored.marketing);
      applyConsent(stored);
    } else {
      setVisible(true);
    }
    const reopen = () => {
      const current = readStored();
      setAnalytics(!!current?.analytics);
      setMarketing(!!current?.marketing);
      setCustomising(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  const save = useCallback((c: Consent) => {
    const previous = readStored();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...c, savedAt: new Date().toISOString() }));
    } catch {
      /* storage blocked: choice applies for this page view only */
    }
    applyConsent(c);
    setVisible(false);
    setCustomising(false);
    // Withdrawing a previously granted consent: reload so already-loaded trackers stop.
    if (previous && ((previous.analytics && !c.analytics) || (previous.marketing && !c.marketing))) {
      window.location.reload();
    }
  }, []);

  if (!visible || pathname?.startsWith("/admin")) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[60] bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 text-slate-700"
    >
      <h2 className="font-sora text-sm font-black text-navy mb-1.5">We value your privacy</h2>
      <p className="text-xs leading-relaxed text-slate-600">
        We use essential cookies to run this site. With your permission we also use analytics and marketing cookies to
        understand how the site is used and to measure our ads. You can change your choice at any time. See our{" "}
        <Link href="/cookie-policy" className="text-blue font-bold underline underline-offset-2">
          Cookie Policy
        </Link>
        .
      </p>

      {customising && (
        <div className="mt-4 space-y-3 text-xs">
          <label className="flex items-start gap-3 opacity-70">
            <input type="checkbox" checked disabled className="mt-0.5 w-4 h-4 accent-blue" />
            <span>
              <span className="font-bold text-navy">Essential</span> — login, security, payments and your saved
              preferences. Always on.
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-blue"
            />
            <span>
              <span className="font-bold text-navy">Analytics</span> — anonymous usage statistics (Google Analytics via
              Tag Manager, Microsoft Clarity).
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-blue"
            />
            <span>
              <span className="font-bold text-navy">Marketing</span> — measures whether our Google Ads lead to
              applications.
            </span>
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        {customising ? (
          <button
            type="button"
            onClick={() => save({ analytics, marketing })}
            className="flex-1 bg-navy text-white font-sora font-extrabold text-xs px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            Save my choices
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomising(true)}
            className="flex-1 border border-slate-300 text-navy font-sora font-extrabold text-xs px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Customise
          </button>
        )}
        <button
          type="button"
          onClick={() => save({ analytics: false, marketing: false })}
          className="flex-1 border border-slate-300 text-navy font-sora font-extrabold text-xs px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Reject non-essential
        </button>
        <button
          type="button"
          onClick={() => save({ analytics: true, marketing: true })}
          className="flex-1 bg-[#22c55e] hover:bg-[#16a34a] text-white font-sora font-extrabold text-xs px-4 py-2.5 rounded-xl transition-colors"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}
