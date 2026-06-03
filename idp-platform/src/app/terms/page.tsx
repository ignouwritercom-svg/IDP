import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";

export const metadata = {
  title: "Terms & Conditions — Driving International Association",
  description: "Driving International Association's terms of service and membership rules.",
};

export default function TermsPage() {
  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      <Header />
      <LegalContent initialTab="terms" />
      <Footer />
    </main>
  );
}
