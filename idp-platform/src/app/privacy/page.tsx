import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";

export const metadata = {
  title: "Privacy Policy — Driving International Association",
  description: "Driving International Association's privacy and personal data protection policy.",
};

export default function PrivacyPage() {
  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      <Header />
      <LegalContent initialTab="privacy" />
      <Footer />
    </main>
  );
}
