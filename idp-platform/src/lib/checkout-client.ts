export function formatCheckoutAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export function getStripeCheckoutQuote(currency: string, finalAmount: number, baseAmount: number, usdBase: number) {
  // An INR coupon cannot be subtracted directly from a USD price.
  const amount = currency === "INR"
    ? (baseAmount > 0 ? usdBase * Math.max(0, finalAmount) / baseAmount : 0)
    : finalAmount;
  const roundedAmount = Number(amount.toFixed(2));
  return {
    currency: currency === "INR" ? "USD" : currency,
    amount: roundedAmount,
    // Match create-intent's minimum without silently increasing the charge.
    available: Number.isFinite(roundedAmount) && roundedAmount >= 0.5,
  };
}

type RazorpayInstance = { open: () => void };
export type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;
let razorpayLoad: Promise<RazorpayConstructor> | null = null;

export function loadRazorpayCheckout(): Promise<RazorpayConstructor> {
  const loaded = (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay;
  if (loaded) return Promise.resolve(loaded);
  if (razorpayLoad) return razorpayLoad;

  razorpayLoad = new Promise<RazorpayConstructor>((resolve, reject) => {
    const source = "https://checkout.razorpay.com/v1/checkout.js";
    let script = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
    const created = !script;
    if (!script) {
      script = document.createElement("script");
      script.src = source;
      script.async = true;
    }
    const checkoutScript = script;
    const cleanup = () => {
      window.clearTimeout(timeout);
      checkoutScript.removeEventListener("load", onLoad);
      checkoutScript.removeEventListener("error", onError);
    };
    const onError = () => {
      cleanup();
      checkoutScript.remove();
      reject(new Error("Secure checkout could not load. Check your connection and try again."));
    };
    const onLoad = () => {
      const constructor = (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay;
      if (!constructor) return onError();
      cleanup();
      resolve(constructor);
    };
    const timeout = window.setTimeout(onError, 15000);
    checkoutScript.addEventListener("load", onLoad, { once: true });
    checkoutScript.addEventListener("error", onError, { once: true });
    if (created) document.body.appendChild(checkoutScript);
  }).catch((error) => {
    razorpayLoad = null;
    throw error;
  });
  return razorpayLoad;
}
