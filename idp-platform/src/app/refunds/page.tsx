import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export const metadata = { title: "Refund Policy — Driving International Association" };

export default function RefundsPage() {
  return (
    <main className="flex-1 flex flex-col">
      <Header />
      <div className="max-w-3xl mx-auto px-4 py-20 w-full">
        <h1 className="font-sora font-black text-navy text-4xl mb-2">Refund Policy</h1>
        <p className="text-sm text-muted mb-10">Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>

        {/* Guarantee Banner */}
        <div className="bg-green-50 border-2 border-green-400 rounded-2xl p-6 mb-10 flex items-start gap-4">
          <span className="text-3xl">🛡️</span>
          <div>
            <h2 className="font-sora font-black text-green-800 text-lg mb-1">100% Money-Back Guarantee</h2>
            <p className="text-green-700 text-sm">If your IDP is not accepted anywhere in the world for any legitimate reason, we will refund you in full. No questions asked.</p>
          </div>
        </div>

        <div className="space-y-8 text-muted leading-relaxed">
          {[
            {
              title: "Full Refund — Eligible Cases",
              body: "You are eligible for a full refund if: (1) Your IDP is refused by a car rental company or law enforcement in any country, (2) Your application is rejected by our team due to document quality issues and re-submission fails, (3) You request a refund within 48 hours of payment before your application is processed.",
            },
            {
              title: "Partial Refund — Eligible Cases",
              body: "A partial refund (50%) may be issued if: (1) You request a cancellation after your IDP has been issued but before it has been used, (2) Your physical NFC Kit is returned unopened.",
            },
            {
              title: "No Refund — Ineligible Cases",
              body: "Refunds will not be issued if: (1) Your IDP was refused because your original domestic driving license was expired or invalid, (2) You submitted fraudulent documents, (3) You refused to provide valid documents for re-verification, (4) More than 30 days have passed since the issue date.",
            },
            {
              title: "How to Request a Refund",
              body: "Contact us via WhatsApp or email with your Application ID and reason for refund. Refunds are processed within 5–7 business days back to your original payment method.",
            },
          ].map(({ title, body }) => (
            <div key={title}>
              <h2 className="font-sora font-black text-navy text-lg mb-2">{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/contact" className="btn-primary px-8 py-3 inline-block">
            Request a Refund →
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}
