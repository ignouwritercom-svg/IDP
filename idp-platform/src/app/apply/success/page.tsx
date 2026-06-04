"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CheckCircle, Mail, Key, ShieldCheck, ArrowRight } from "lucide-react";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your email address";

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="bg-white border border-border-custom rounded-3xl shadow-xl p-8 md:p-12 space-y-8">
        {/* Success Icon */}
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-green-100 text-green rounded-full flex items-center justify-center animate-bounce">
            <CheckCircle className="w-10 h-10" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <h1 className="font-sora text-3xl font-black text-navy">
            Application Submitted! 🎉
          </h1>
          <p className="text-slate-500 text-sm">
            Your documents have been received and are currently under review.
          </p>
        </div>

        {/* Info Box */}
        <div className="bg-[#f0f4ff] border border-blue/10 rounded-2xl p-6 text-left space-y-4">
          <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
            <Key className="w-4 h-4 text-blue" />
            Check Your Email for Credentials
          </h3>
          <p className="text-slate-600 text-xs leading-relaxed">
            We have automatically set up an account for you. A temporary password has been generated and sent to:
          </p>
          <div className="bg-white border border-border-custom rounded-xl px-4 py-3 font-bold text-navy text-sm flex items-center gap-2">
            <Mail className="w-4 h-4 text-slate-400" />
            <span>{email}</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed italic">
            *Please check your spam or promotions folder if you don&apos;t see it in your inbox within a few minutes.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 pt-4">
          <Link
            href="/sign-in"
            className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
          >
            Sign In to Your Dashboard <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-xs text-muted font-bold flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            Secure application access via Clerk Identity
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ApplySuccessPage() {
  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      <Header />
      <div className="flex-1 flex items-center justify-center">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold text-muted mt-4">Loading success page...</p>
          </div>
        }>
          <SuccessContent />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
