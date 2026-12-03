import React from "react";
import { createRoot } from "react-dom/client";
import { ApplicationForm } from "@checkout";
import { useCartStore } from "@/store/cartStore";
const probe = window.checkoutProbe;
const settings = new URLSearchParams(location.search);
const response = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
window.fetch = async (input, init) => {
    const url = String(input);
    const data = init?.body ? JSON.parse(String(init.body)) : {};
    probe.requests.push({ url, data });
    if (url === "/api/config/pricing")
        return response({ success: true, prices: { DIGITAL: { 1: 21, 2: 26, 3: 32 }, NFC_KIT: { 1: 32, 2: 37, 3: 42 } } });
    if (url === "/api/countries")
        return response([{ name: "India" }, { name: "Belize" }]);
    if (url.endsWith("create-intent")) {
        probe.intents++;
        if (settings.has("intentFail") && probe.intents === 1)
            return response({ error: "Test gateway unavailable" }, 503);
        return response({ clientSecret: `pi_fixture_${probe.intents}_secret_fixture` });
    }
    if (url.endsWith("stripe/confirm")) {
        probe.stripeVerifications++;
        if (settings.has("confirmFail") && probe.stripeVerifications === 1)
            return response({ error: "Test confirmation failure" }, 503);
        return response({ success: true, applicationId: "fixture-stripe-application" });
    }
    if (url.endsWith("razorpay/create")) {
        probe.orders++;
        return response({ orderId: "order_fixture", amount: 19.99000000000001, currency: "INR", keyId: "rzp_test_fixture" });
    }
    if (url.endsWith("razorpay/verify")) {
        probe.razorpayVerifications++;
        if (settings.has("confirmFail") && probe.razorpayVerifications === 1)
            return response({ error: "Test confirmation failure" }, 503);
        return response({ success: true, applicationId: "fixture-razorpay-application" });
    }
    throw new Error(`Unexpected fixture request: ${url}`);
};
localStorage.setItem("idp_apply_step", "2");
localStorage.setItem("idp_apply_issuing_country", "India");
localStorage.setItem("idp_apply_destination_country", "Belize");
localStorage.setItem("idp_apply_personal_data", JSON.stringify({
    firstName: "Fixture", lastName: "Customer", email: "customer@example.test", phoneCode: "+91", phone: "9000000000",
    dob: "1990-01-01", sex: "Other", parentName: "Fixture Parent", countryOfBirth: "India", countryOfResidence: "India",
    licenseNumber: "TEST-ONLY", licenseClass: ["B"], licenseStreetAddress: "Test Street", licenseCity: "Test City",
    licenseState: "Test State", licenseZipCode: "000000", licenseCountry: "India",
}));
useCartStore.setState(settings.has("inr")
    ? { productType: "DIGITAL", validity: 1, currency: "INR", baseAmount: 1999, finalAmount: 19.99000000000001, discount: 1979.01 }
    : { productType: "DIGITAL", validity: 1, currency: "USD", baseAmount: 21, finalAmount: 21, discount: 0 });
window.setCheckoutAmount = (amount) => useCartStore.setState({ finalAmount: amount });
createRoot(document.getElementById("root")).render(<ApplicationForm />);
