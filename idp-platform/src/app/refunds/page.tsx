import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";

export const metadata = {
  title: "Refund Policy & Guarantees — Driving International Association",
  description: "Driving International Association's refund policy, support rules, and service guarantees.",
};

export default function RefundsPage() {
  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      <Header />
      <LegalContent initialTab="refunds" />
      <Footer />
    </main>
  );
}
