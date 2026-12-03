"use client";

import { useRef, useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { formatCheckoutAmount } from "@/lib/checkout-client";

type StripePaymentFormProps = {
  finalAmount: number;
  currency: string;
  paymentLoading: boolean;
  disabled: boolean;
  claimPayment: () => boolean;
  releasePayment: () => void;
  buildApplicationData: () => Record<string, unknown>;
  onNext: (applicationId: string) => void;
  onPaymentReceived: () => void;
};

export function StripePaymentForm({ finalAmount, currency, paymentLoading, disabled, claimPayment, releasePayment, buildApplicationData, onNext, onPaymentReceived }: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const ready = useRef(false);
  const inFlight = useRef(false);
  const paidIntent = useRef<string | null>(null);
  const submittedApplication = useRef<Record<string, unknown> | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (disabled || paymentLoading || inFlight.current) return;
    if (!paidIntent.current && (!stripe || !elements || !ready.current || !elements.getElement("payment"))) return;
    if (!claimPayment()) return;

    // A ref also blocks two taps before React has committed the disabled button.
    inFlight.current = true;
    setError(null);
    try {
      if (!paidIntent.current && stripe && elements) {
        submittedApplication.current = buildApplicationData();
        const { error: submitError } = await elements.submit();
        if (submitError) throw new Error(submitError.message || "Please check your payment details.");
        const result = await stripe.confirmPayment({ elements, redirect: "if_required" });
        if (result.error) throw new Error(result.error.message || "Payment could not be completed.");
        if (result.paymentIntent?.status !== "succeeded") throw new Error("Payment is not yet confirmed. Please check its status before trying again.");
        paidIntent.current = result.paymentIntent.id;
        setPaymentReceived(true);
        onPaymentReceived();
      }

      // Retry order confirmation using the SAME successful payment, never charge again.
      const response = await fetch("/api/payments/stripe/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentIntentId: paidIntent.current, applicationData: submittedApplication.current }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.applicationId) {
        throw new Error("Payment received. We could not finish confirming your order. Select Complete order to retry without paying again.");
      }
      onNext(data.applicationId);
    } catch (failure) {
      console.error("Stripe checkout failed:", failure);
      setError(paidIntent.current
        ? "Payment received. Select Complete order to finish confirmation without paying again."
        : failure instanceof Error ? failure.message : "Payment could not be completed. Please try again.");
    } finally {
      inFlight.current = false;
      releasePayment();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Keep the Element mounted while submit/confirmPayment read its iframe. */}
      <PaymentElement
        options={{ layout: "tabs", wallets: { applePay: "auto", googlePay: "auto" } }}
        onReady={() => { ready.current = true; setIsReady(true); setError(null); }}
        onLoadError={() => {
          ready.current = false;
          setIsReady(false);
          setError("The card payment form could not load. You can use the Razorpay option above.");
        }}
      />
      {error && <p role="alert" className="text-red-500 text-xs font-bold bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}
      <button
        type="submit"
        disabled={disabled || paymentLoading || (!paymentReceived && (!stripe || !elements || !isReady))}
        className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 text-white shadow-md cursor-pointer"
        style={{ background: "linear-gradient(135deg, #635bff 0%, #4b45e4 100%)" }}
      >
        {paymentLoading ? "Processing payment..." : paymentReceived ? "Complete order" : !isReady
          ? "Loading secure card form..."
          : `Pay ${formatCheckoutAmount(finalAmount, currency)} via Stripe (Apple Pay / Card)`}
      </button>
    </form>
  );
}
