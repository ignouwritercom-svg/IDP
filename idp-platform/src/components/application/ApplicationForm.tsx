"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCartStore } from "@/store/cartStore";
import { BASE_PRICES } from "@/config/pricing";
import { DocumentUploader } from "./DocumentUploader";
import { Check, ChevronRight, ShieldCheck, Package, Smartphone } from "lucide-react";

// ── STEP INDICATOR ─────────────────────────────────────────────────────────
const STEPS = ["Select Product", "Personal Details", "Payment", "Upload Documents"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-between mb-10">
      {STEPS.map((step, i) => (
        <div key={step} className="flex items-center flex-1">
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-sora font-black text-sm transition-all ${
                i < current
                  ? "bg-green text-white"
                  : i === current
                  ? "bg-navy text-white ring-4 ring-navy/20"
                  : "bg-gray-100 text-muted"
              }`}
            >
              {i < current ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-[10px] font-bold mt-1.5 text-center hidden sm:block ${i === current ? "text-navy" : "text-muted"}`}>
              {step}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 ${i < current ? "bg-green" : "bg-gray-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── STEP 1: PRODUCT SELECTOR ─────────────────────────────────────────────
function Step1({ onNext }: { onNext: () => void }) {
  const { productType, validity, setProduct, setValidity, couponCode, discount, setAmounts, setCoupon } = useCartStore();
  const [couponInput, setCouponInput] = useState(couponCode || "");
  const [couponStatus, setCouponStatus] = useState<"idle" | "valid" | "invalid">("idle");
  const [couponMsg, setCouponMsg] = useState("");

  const basePrice = productType && validity ? BASE_PRICES[productType][validity] : 0;
  const finalPrice = Math.max(0, basePrice - discount);

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await fetch(`/api/coupons/validate?code=${couponInput}`);
    const data = await res.json();
    if (data.valid) {
      const disc = data.discountType === "PERCENT" ? (basePrice * data.discountValue) / 100 : data.discountValue;
      setCoupon(couponInput.toUpperCase(), disc);
      setCouponStatus("valid");
      setCouponMsg(`Coupon applied! ${data.discountType === "PERCENT" ? data.discountValue + "% off" : "$" + data.discountValue + " off"}`);
    } else {
      setCoupon(null, 0);
      setCouponStatus("invalid");
      setCouponMsg(data.error || "Invalid coupon");
    }
  };

  const canProceed = productType && validity;

  return (
    <div className="space-y-8">
      {/* Product Cards */}
      <div>
        <h3 className="font-sora font-black text-navy text-lg mb-4">Choose Your Product</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { type: "NFC_KIT" as const, icon: Package, title: "NFC Smart Kit", badge: "⭐ Most Popular", includes: ["Physical IDP booklet", "NFC smart card", "QR verification", "Digital PDF copy", "5–7 day delivery"], note: "Accepted in ALL countries including Physical-only" },
            { type: "DIGITAL" as const, icon: Smartphone, title: "Digital IDP", badge: "⚡ Instant", includes: ["Digital PDF copy", "QR verification", "Email delivery 2–4hrs"], note: "NOT valid in countries requiring physical only (e.g. Thailand, UAE, Spain)" },
          ].map(({ type, icon: Icon, title, badge, includes, note }) => (
            <div
              key={type}
              onClick={() => setProduct(type)}
              className={`border-2 rounded-2xl p-5 cursor-pointer transition-all ${
                productType === type ? "border-blue bg-blue/5 shadow-lg shadow-blue/10" : "border-border-custom hover:border-blue/50"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-xl ${productType === type ? "bg-blue text-white" : "bg-gray-100 text-muted"}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-blue bg-blue/10 px-2 py-0.5 rounded-full">{badge}</span>
              </div>
              <h4 className="font-sora font-black text-navy text-base mb-1">{title}</h4>
              {validity && <div className="font-sora font-black text-2xl text-blue mb-2">${BASE_PRICES[type][validity]}</div>}
              <ul className="space-y-1 mb-3">
                {includes.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-text-custom">
                    <Check className="w-3 h-3 text-green shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <p className="text-[10px] text-muted italic border-t border-border-custom pt-2">{note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Validity Selector */}
      {productType && (
        <div>
          <h3 className="font-sora font-black text-navy text-lg mb-4">Select Validity Period</h3>
          <div className="grid grid-cols-3 gap-3">
            {([1, 2, 3] as const).map((yr) => (
              <button
                key={yr}
                onClick={() => { setValidity(yr); if (productType) setAmounts(BASE_PRICES[productType][yr], BASE_PRICES[productType][yr] - discount, "USD"); }}
                className={`border-2 rounded-xl p-4 text-center font-sora font-black transition-all ${
                  validity === yr ? "border-blue bg-blue text-white" : "border-border-custom hover:border-blue text-navy"
                }`}
              >
                <div className="text-2xl">${BASE_PRICES[productType][yr]}</div>
                <div className="text-xs opacity-80">{yr} Year{yr > 1 ? "s" : ""}</div>
                {yr === 3 && <div className="text-[9px] mt-1 font-bold bg-gold text-navy px-2 py-0.5 rounded-full">Best Value</div>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Coupon */}
      {productType && validity && (
        <div>
          <h3 className="font-sora font-black text-navy text-lg mb-3">Coupon Code</h3>
          <div className="flex gap-3">
            <input
              value={couponInput}
              onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponStatus("idle"); }}
              placeholder="Enter coupon code..."
              className="flex-1 border border-border-custom rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-blue"
            />
            <button onClick={applyCoupon} className="btn-secondary px-5 py-2.5 text-sm">Apply</button>
          </div>
          {couponStatus === "valid" && <p className="text-green-600 text-xs font-bold mt-2">✓ {couponMsg}</p>}
          {couponStatus === "invalid" && <p className="text-red-500 text-xs font-bold mt-2">✗ {couponMsg}</p>}
        </div>
      )}

      {/* Order Summary */}
      {productType && validity && (
        <div className="bg-navy rounded-2xl p-5 text-white">
          <h3 className="font-sora font-black mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="opacity-70">Product</span><span className="font-bold">{productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"}</span></div>
            <div className="flex justify-between"><span className="opacity-70">Validity</span><span className="font-bold">{validity} Year{validity > 1 ? "s" : ""}</span></div>
            <div className="flex justify-between"><span className="opacity-70">Base Price</span><span className="font-bold">${basePrice}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-400"><span>Discount</span><span>-${discount}</span></div>}
            <div className="border-t border-white/20 pt-2 flex justify-between text-lg font-black">
              <span>Total</span><span className="text-gold">${finalPrice}</span>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={onNext}
        disabled={!canProceed}
        className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        Continue to Personal Details <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

// ── STEP 2: PERSONAL DETAILS ─────────────────────────────────────────────
const personalSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(7, "Phone number too short"),
  dob: z.string().refine((d) => {
    const date = new Date(d);
    const today = new Date();
    const age = today.getFullYear() - date.getFullYear();
    return age >= 18;
  }, "You must be at least 18 years old"),
  country: z.string().min(1, "Country is required"),
  address: z.string().optional(),
  destinationCountry: z.string().optional(),
  licenseNumber: z.string().min(4, "License number too short"),
  licenseIssueDate: z.string().min(1, "License issue date is required"),
  licenseExpiryDate: z.string().refine((d) => new Date(d) > new Date(), "License must not be expired"),
});
type PersonalForm = z.infer<typeof personalSchema>;

function Step2({ onNext, onBack, savedData }: { onNext: (data: PersonalForm) => void; onBack: () => void; savedData?: Partial<PersonalForm> }) {
  const { productType } = useCartStore();
  const { register, handleSubmit, formState: { errors } } = useForm<PersonalForm>({
    resolver: zodResolver(personalSchema),
    defaultValues: savedData,
  });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Full Name *</label>
          <input {...register("fullName")} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" placeholder="As on driving license" />
          {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Email Address *</label>
          <input {...register("email")} type="email" className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Phone Number *</label>
          <input {...register("phone")} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" placeholder="+1 234 567 8900" />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Date of Birth *</label>
          <input {...register("dob")} type="date" className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" />
          {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Home Country *</label>
          <input {...register("country")} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" placeholder="e.g. India" />
          {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Destination Country</label>
          <input {...register("destinationCountry")} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" placeholder="e.g. Thailand" />
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">License Number *</label>
          <input {...register("licenseNumber")} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" />
          {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">License Issue Date *</label>
          <input {...register("licenseIssueDate")} type="date" className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" />
          {errors.licenseIssueDate && <p className="text-red-500 text-xs mt-1">{errors.licenseIssueDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">License Expiry Date *</label>
          <input {...register("licenseExpiryDate")} type="date" className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue" />
          {errors.licenseExpiryDate && <p className="text-red-500 text-xs mt-1">{errors.licenseExpiryDate.message}</p>}
        </div>
      </div>

      {productType === "NFC_KIT" && (
        <div>
          <label className="block text-sm font-bold text-text-custom mb-1">Delivery Address * <span className="text-xs text-muted font-normal">(Required for NFC Kit shipping)</span></label>
          <textarea {...register("address")} rows={3} className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue resize-none" placeholder="Full delivery address including city, state, postal code and country" />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
        </div>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="border border-border-custom rounded-xl px-6 py-3 font-bold text-muted hover:border-blue hover:text-blue transition-colors">
          Back
        </button>
        <button type="submit" className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
          Continue to Payment <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </form>
  );
}

// ── STEP 3: PAYMENT ───────────────────────────────────────────────────────
function Step3({
  onNext,
  onBack,
  personalData,
}: {
  onNext: (applicationId: string) => void;
  onBack: () => void;
  personalData: PersonalForm;
}) {
  const { productType, validity, finalAmount, baseAmount, discount, couponCode, currency } = useCartStore();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildApplicationData = () => ({
    productType: productType!,
    validity: validity!,
    fullName: personalData.fullName,
    email: personalData.email,
    phone: personalData.phone,
    dob: personalData.dob || undefined,
    country: personalData.country,
    address: personalData.address || undefined,
    destinationCountry: personalData.destinationCountry || undefined,
    licenseNumber: personalData.licenseNumber || undefined,
    licenseIssueDate: personalData.licenseIssueDate || undefined,
    licenseExpiryDate: personalData.licenseExpiryDate || undefined,
    currency,
    baseAmount,
    finalAmount,
    couponCode: couponCode ?? undefined,
    discountAmount: discount,
  });

  const handleRazorpay = async () => {
    setPaymentLoading(true);
    setError(null);
    try {
      const createRes = await fetch("/api/payments/razorpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType, validity, currency, discountAmount: discount }),
      });
      if (!createRes.ok) {
        const errorData = await createRes.json().catch(() => ({}));
        throw new Error(errorData.error || "Payment creation failed");
      }
      const { orderId, amount, keyId, currency: gatewayCurrency } = await createRes.json();

      const options = {
        key: keyId,
        amount: amount * 100,
        currency: gatewayCurrency || currency,
        name: "Driving International Association",
        description: `IDP — ${productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"}`,
        order_id: orderId,
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...response, applicationData: buildApplicationData() }),
          });
          const result = await verifyRes.json();
          if (result.success) onNext(result.applicationId);
          else setError("Payment verification failed");
        },
        theme: { color: "#0033CC" },
      };

      const Razorpay = (window as unknown as { Razorpay: new (opts: typeof options) => { open(): void } }).Razorpay;
      new Razorpay(options).open();
    } catch (err: any) {
      setError(err.message || "Payment initialization failed");
    } finally {
      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    const container = document.getElementById("paypal-button-container");
    if (!container) return;

    const renderButtons = () => {
      const paypal = (window as any).paypal;
      if (!paypal) return;

      container.innerHTML = ""; // Clear placeholder
      
      paypal.Buttons({
        createOrder: async () => {
          setError(null);
          try {
            const res = await fetch("/api/payments/paypal/create", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ amount: finalAmount, currency: "USD" }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to initialize PayPal");
            return data.orderId;
          } catch (err: any) {
            setError(err.message || "Failed to start PayPal transaction");
            throw err;
          }
        },
        onApprove: async (data: any) => {
          setPaymentLoading(true);
          try {
            const res = await fetch("/api/payments/paypal/capture", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderID,
                applicationData: buildApplicationData(),
              }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "PayPal payment capture failed");
            if (result.success) {
              onNext(result.applicationId);
            } else {
              setError("Payment confirmation failed");
            }
          } catch (err: any) {
            setError(err.message || "Failed to confirm payment");
          } finally {
            setPaymentLoading(false);
          }
        },
        onError: (err: any) => {
          setError("PayPal transaction failed. Please try again.");
          console.error(err);
        },
        style: {
          layout: "vertical",
          color: "gold",
          shape: "rect",
          label: "paypal",
        },
      }).render("#paypal-button-container");
    };

    if ((window as any).paypal) {
      renderButtons();
      return;
    }

    const script = document.createElement("script");
    script.id = "paypal-sdk-script";
    script.src = `https://www.paypal.com/sdk/js?client-id=${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "AR_s4pGeZg3kLI0CVJt9M5T2yr_lRExkT4EdF9jEP2fGvgLwUl3gaVQ01Qz0Mx-X6nN2ACYjrp6Tw_9d"}&currency=USD`;
    script.async = true;
    script.onload = renderButtons;
    document.body.appendChild(script);

    return () => {
      // Clear buttons but keep script so we don't reload multiple times
      if (container) container.innerHTML = "";
    };
  }, [finalAmount]);

  return (
    <div className="space-y-6">
      {/* Order Summary */}
      <div className="bg-bg-custom rounded-2xl border border-border-custom p-5">
        <h3 className="font-sora font-black text-navy mb-4">Order Summary</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted">Product</span><span className="font-bold">{productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"}</span></div>
          <div className="flex justify-between"><span className="text-muted">Validity</span><span className="font-bold">{validity} Year{validity! > 1 ? "s" : ""}</span></div>
          <div className="flex justify-between"><span className="text-muted">Name</span><span className="font-bold">{personalData.fullName}</span></div>
          {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${discount}</span></div>}
          <div className="flex justify-between text-lg font-black pt-3 border-t border-border-custom">
            <span className="text-navy">Total</span><span className="text-blue">${finalAmount} USD</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3 text-sm">
        <ShieldCheck className="w-5 h-5 text-green-600 shrink-0" />
        <span className="text-green-800 font-bold">100% Money-Back Guarantee — full refund if not accepted anywhere</span>
      </div>

      {error && <p className="text-red-500 text-sm font-bold bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

      <div className="space-y-3">
        <p className="text-xs font-bold text-muted text-center uppercase tracking-wider">Choose Payment Method</p>
        
        {/* Razorpay */}
        <button
          onClick={handleRazorpay}
          disabled={paymentLoading}
          className="w-full btn-secondary py-4 flex items-center justify-center gap-3 text-base disabled:opacity-60 font-black"
        >
          {paymentLoading ? "Processing..." : "💳 Pay with Card / UPI / Razorpay"}
        </button>

        <div className="text-center text-xs text-muted font-bold">or</div>

        {/* PayPal container */}
        <div id="paypal-button-container" className="w-full min-h-[50px] transition-all duration-300">
          <div className="animate-pulse bg-gray-100 rounded-xl h-14 flex items-center justify-center text-xs font-bold text-muted border border-border-custom">
            Loading PayPal Secure checkout...
          </div>
        </div>
      </div>

      <button onClick={onBack} className="w-full border border-border-custom rounded-xl py-3 font-bold text-muted hover:border-blue hover:text-blue transition-colors">
        ← Back
      </button>
    </div>
  );
}

// ── STEP 4: UPLOAD DOCUMENTS ─────────────────────────────────────────────
function Step4({ applicationId, email }: { applicationId: string; email: string }) {
  const router = useRouter();
  const { reset } = useCartStore();
  const [uploads, setUploads] = useState<{
    passportUrl?: string; passportKey?: string;
    licenseUrl?: string; licenseKey?: string;
    profileUrl?: string; profileKey?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    await fetch(`/api/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        passportUrl: uploads.passportKey,
        licenseUrl: uploads.licenseKey,
        profilePhotoUrl: uploads.profileKey,
        status: "UNDER_REVIEW",
      }),
    });
    
    // Clear persisted application state upon successful submission
    try {
      localStorage.removeItem("idp_apply_step");
      localStorage.removeItem("idp_apply_personal_data");
      localStorage.removeItem("idp_apply_app_id");
    } catch (e) {
      console.error("Failed to clear application progress storage:", e);
    }

    reset();
    router.push(`/apply/success?email=${encodeURIComponent(email)}`);
  };

  const allUploaded = uploads.passportKey && uploads.licenseKey && uploads.profileKey;

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-start gap-4">
        <div className="text-3xl">🎉</div>
        <div>
          <h3 className="font-sora font-black text-green-800 text-lg">Payment Confirmed!</h3>
          <p className="text-green-700 text-sm mt-1">Now upload your documents so we can process your IDP. We&apos;ll have it ready within 24 hours.</p>
        </div>
      </div>

      <div className="space-y-5">
        <DocumentUploader
          label="Passport Photo *"
          fieldName="passport"
          applicationId={applicationId}
          folder="passports"
          onUploadComplete={(url, key) => setUploads((u) => ({ ...u, passportUrl: url, passportKey: key }))}
        />
        <DocumentUploader
          label="Driving License Photo *"
          fieldName="license"
          applicationId={applicationId}
          folder="licenses"
          onUploadComplete={(url, key) => setUploads((u) => ({ ...u, licenseUrl: url, licenseKey: key }))}
        />
        <DocumentUploader
          label="Profile Photo *"
          fieldName="profile"
          applicationId={applicationId}
          folder="profiles"
          onUploadComplete={(url, key) => setUploads((u) => ({ ...u, profileUrl: url, profileKey: key }))}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!allUploaded || submitting}
        className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Submitting..." : allUploaded ? "Submit Application →" : "Upload All Documents to Continue"}
      </button>
    </div>
  );
}

// ── MAIN APPLICATION FORM ─────────────────────────────────────────────────
export function ApplicationForm() {
  const [step, setStep] = useState(0);
  const [personalData, setPersonalData] = useState<PersonalForm | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved application draft from localStorage on mount
  useEffect(() => {
    try {
      const savedStep = localStorage.getItem("idp_apply_step");
      const savedData = localStorage.getItem("idp_apply_personal_data");
      const savedAppId = localStorage.getItem("idp_apply_app_id");

      if (savedStep) {
        setStep(parseInt(savedStep, 10));
      }
      if (savedData) {
        setPersonalData(JSON.parse(savedData));
      }
      if (savedAppId) {
        setApplicationId(savedAppId);
      }
    } catch (e) {
      console.error("Failed to load saved application progress:", e);
    }
    setIsLoaded(true);
  }, []);

  // Save current progress to localStorage as draft whenever state changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("idp_apply_step", step.toString());
      if (personalData) {
        localStorage.setItem("idp_apply_personal_data", JSON.stringify(personalData));
      } else {
        localStorage.removeItem("idp_apply_personal_data");
      }
      if (applicationId) {
        localStorage.setItem("idp_apply_app_id", applicationId);
      } else {
        localStorage.removeItem("idp_apply_app_id");
      }
    } catch (e) {
      console.error("Failed to persist application progress:", e);
    }
  }, [step, personalData, applicationId, isLoaded]);

  const clearProgress = () => {
    if (window.confirm("Are you sure you want to clear your current progress and start a new application?")) {
      try {
        localStorage.removeItem("idp_apply_step");
        localStorage.removeItem("idp_apply_personal_data");
        localStorage.removeItem("idp_apply_app_id");
      } catch (e) {
        console.error(e);
      }
      setStep(0);
      setPersonalData(null);
      setApplicationId(null);
    }
  };

  if (!isLoaded) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <span className="eyebrow-pill mb-4">Apply Online</span>
          <h1 className="section-heading mt-3">Get Your IDP in 4 Steps</h1>
          <p className="text-muted mt-2">Fast · Secure · 100% Money-Back Guarantee</p>
        </div>
        <div className="bg-white border border-border-custom rounded-3xl shadow-xl shadow-navy/5 p-6 md:p-8 flex flex-col items-center justify-center min-h-[350px]">
          <div className="w-10 h-10 border-4 border-blue border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-muted mt-4">Loading your application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Preload Razorpay checkout script early in the checkout flow */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="text-center mb-10">
        <span className="eyebrow-pill mb-4">Apply Online</span>
        <h1 className="section-heading mt-3">Get Your IDP in 4 Steps</h1>
        <p className="text-muted mt-2">Fast · Secure · 100% Money-Back Guarantee</p>
      </div>

      <div className="bg-white border border-border-custom rounded-3xl shadow-xl shadow-navy/5 p-6 md:p-8">
        <StepIndicator current={step} />

        {step === 0 && <Step1 onNext={() => setStep(1)} />}
        {step === 1 && (
          <Step2
            onNext={(data) => { setPersonalData(data); setStep(2); }}
            onBack={() => setStep(0)}
            savedData={personalData ?? undefined}
          />
        )}
        {step === 2 && personalData && (
          <Step3
            personalData={personalData}
            onNext={(id) => { setApplicationId(id); setStep(3); }}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && applicationId && <Step4 applicationId={applicationId} email={personalData?.email || ""} />}
      </div>

      {step > 0 && (
        <div className="text-center mt-6">
          <button
            onClick={clearProgress}
            className="text-xs text-muted hover:text-red-500 font-bold transition-colors underline"
          >
            Clear progress and start new application
          </button>
        </div>
      )}
    </div>
  );
}
