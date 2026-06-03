import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";

export const metadata = {
  title: "Legal Disclaimer & Policies — Driving International Association",
  description: "Official legal policies, guarantees, privacy notice, and terms & conditions for the Driving International Association.",
};

export default function LegalDisclaimerPage() {
  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      <Header />
      <LegalContent initialTab="disclaimer" />
      <Footer />
    </main>
  );
}
