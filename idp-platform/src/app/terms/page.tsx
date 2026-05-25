import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = { title: "Terms of Service — Driving International Association" };

export default function TermsPage() {
  return (
    <main className="flex-1 flex flex-col">
      <Header />
      <div className="max-w-3xl mx-auto px-4 py-20 w-full">
        <h1 className="font-sora font-black text-navy text-4xl mb-6">Terms of Service</h1>
        <div className="prose prose-slate max-w-none space-y-6 text-muted">
          <p className="text-sm text-muted">Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>

          {[
            { title: "1. Acceptance of Terms", body: "By using the Driving International Association platform, you agree to these Terms of Service. If you do not agree, please do not use our services." },
            { title: "2. IDP Validity", body: "An International Driving Permit (IDP) issued by us is valid only when accompanied by your original, valid national driving license. The IDP does not replace your domestic driving license." },
            { title: "3. Eligibility", body: "You must be at least 18 years of age and hold a valid driving license from your country of residence to apply for an IDP." },
            { title: "4. Refund Policy", body: "We offer a 100% money-back guarantee. If your IDP is not accepted for any legitimate reason anywhere in the world, contact us within 30 days for a full refund. Refunds are not issued if the IDP was used or if the rejection was due to user error (e.g., expired domestic license)." },
            { title: "5. Document Accuracy", body: "You are responsible for submitting accurate and genuine documents. Submitting fraudulent documents is illegal and will result in immediate cancellation without refund and may be reported to authorities." },
            { title: "6. Delivery", body: "Digital IDPs are delivered via email within 2–4 hours of approval. Physical NFC Smart Kits ship within 24 hours of approval. Delivery times for physical kits are estimates and may vary by destination country." },
            { title: "7. Limitation of Liability", body: "We are not liable for any fines, penalties, or legal consequences arising from improper use of the IDP. The IDP must always be presented alongside the original domestic license." },
          ].map(({ title, body }) => (
            <div key={title}>
              <h2 className="font-sora font-black text-navy text-lg mb-2">{title}</h2>
              <p className="leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
