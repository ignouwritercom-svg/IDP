import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WebPageJsonLd } from "@/components/JsonLd";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";
const TITLE = "Cookie Policy | Driving International Association";
const DESCRIPTION =
  "How Driving International Association uses cookies and similar technologies, which ones are essential, and how to change your cookie choices at any time.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${APP_URL}/cookie-policy` },
  robots: { index: true, follow: true },
};

export const revalidate = 86400;

const COOKIE_GROUPS = [
  {
    name: "Essential",
    consent: "Always on — no consent needed",
    purpose:
      "Keep you signed in, protect the site and your payments from fraud, and remember your cookie choice, language and currency.",
    examples:
      "Sign-in session cookies (Clerk), payment and fraud-prevention cookies set by Stripe, Razorpay or PayPal at checkout, your saved cookie choice, and language/currency preferences stored in your browser.",
  },
  {
    name: "Functional",
    consent: "Set only when you use the feature",
    purpose: "Translate the site when you choose a language other than English.",
    examples: "The googtrans cookie set by Google Translate.",
  },
  {
    name: "Analytics",
    consent: "Only with your consent",
    purpose: "Show us, in aggregate, which pages are used and where visitors have trouble, so we can improve the site.",
    examples: "Google Analytics (loaded through Google Tag Manager) and Microsoft Clarity (cookies such as _ga, _clck, _clsk).",
  },
  {
    name: "Marketing",
    consent: "Only with your consent",
    purpose: "Measure whether our Google Ads lead to IDP applications.",
    examples: "Google Ads conversion and remarketing cookies (such as _gcl_au).",
  },
];

export default function CookiePolicyPage() {
  return (
    <>
      <WebPageJsonLd name={TITLE} description={DESCRIPTION} urlPath="/cookie-policy" />
      <Header />
      <main className="flex-1 bg-bg-custom">
        <div className="max-w-3xl mx-auto px-4 py-14 sm:py-20">
          <p className="text-xs font-black tracking-widest text-blue uppercase mb-3">Legal</p>
          <h1 className="font-sora text-3xl sm:text-4xl font-black text-navy mb-3">Cookie Policy</h1>
          <p className="text-sm text-slate-500 mb-10">Last updated: 4 November 2026</p>

          <div className="space-y-8 text-sm leading-relaxed text-slate-700">
            <section className="space-y-2">
              <h2 className="font-sora text-lg font-black text-navy">What are cookies?</h2>
              <p>
                Cookies are small text files that a website stores on your device. We also use similar technologies such
                as your browser&apos;s local storage. They help the site work, keep it secure, remember your choices and,
                with your permission, show us how it is used.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-sora text-lg font-black text-navy">The cookies we use</h2>
              <div className="space-y-3">
                {COOKIE_GROUPS.map((g) => (
                  <div key={g.name} className="bg-white border border-slate-200 rounded-2xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-sora text-sm font-black text-navy">{g.name}</h3>
                      <span className="text-[11px] font-bold text-slate-500">{g.consent}</span>
                    </div>
                    <p className="mb-1.5">{g.purpose}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-bold">Examples:</span> {g.examples}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Third-party cookies are controlled by the provider named above and are governed by that provider&apos;s
                own privacy policy. Cookie lifetimes range from the length of your visit to about two years, depending
                on the cookie.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-sora text-lg font-black text-navy">Your choices</h2>
              <p>
                When you first visit, non-essential cookies stay off until you choose <strong>Accept all</strong>,{" "}
                <strong>Reject non-essential</strong> or <strong>Customise</strong> in the cookie banner. You can change
                or withdraw your choice at any time using <strong>Cookie Settings</strong> in the footer of any page.
                You can also block or delete cookies in your browser settings; the essential cookies are needed for sign-in
                and checkout, so those features may not work if you block them.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-sora text-lg font-black text-navy">More information</h2>
              <p>
                For how we handle your personal data, read our{" "}
                <Link href="/privacy" className="text-blue font-bold underline underline-offset-2">
                  Privacy &amp; Security
                </Link>{" "}
                page. Questions about cookies? Reach us through the{" "}
                <Link href="/contact" className="text-blue font-bold underline underline-offset-2">
                  contact page
                </Link>
                . We may update this policy when our cookies or tools change; the date above shows the latest revision.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
