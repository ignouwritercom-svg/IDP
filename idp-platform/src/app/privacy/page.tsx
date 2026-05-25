import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = { title: "Privacy Policy — Driving International Association" };

export default function PrivacyPage() {
  return (
    <main className="flex-1 flex flex-col">
      <Header />
      <div className="max-w-3xl mx-auto px-4 py-20 w-full">
        <h1 className="font-sora font-black text-navy text-4xl mb-2">Privacy Policy</h1>
        <p className="text-sm text-muted mb-10">Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
        <div className="space-y-8 text-muted leading-relaxed">
          {[
            {
              title: "Information We Collect",
              body: "We collect the following personal information when you apply for an IDP: full name, date of birth, email address, phone number, home country, delivery address (for physical kits), passport photo, driving license photo, and profile photo. We also collect payment information (processed securely by Razorpay/PayPal — we never store card details).",
            },
            {
              title: "How We Use Your Information",
              body: "We use your information solely to: process your IDP application, generate your IDP documents, ship physical kits (NFC Smart Kit orders), send you email communications related to your application, and improve our services. We do not sell or share your personal data with third parties for marketing purposes.",
            },
            {
              title: "Data Storage & Security",
              body: "Your data is stored securely on AWS infrastructure (RDS for database, S3 for document storage) with encryption at rest and in transit. Documents uploaded to S3 are accessible only via time-limited presigned URLs. We retain your data for as long as your IDP is valid, plus an additional 2 years for legal compliance.",
            },
            {
              title: "Cookies",
              body: "We use essential cookies for authentication (via Clerk) and session management. We do not use tracking or advertising cookies.",
            },
            {
              title: "Your Rights",
              body: "You have the right to access, correct, or delete your personal data at any time. To exercise these rights, contact us at privacy@drivinginternationalassociation.com. We will respond within 30 days.",
            },
            {
              title: "Contact",
              body: "For privacy-related questions, email privacy@drivinginternationalassociation.com or contact us via WhatsApp.",
            },
          ].map(({ title, body }) => (
            <div key={title}>
              <h2 className="font-sora font-black text-navy text-lg mb-2">{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
