import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LegalContent } from "@/components/LegalContent";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("terms");
}

export default function TermsPage() {
  return (
    <main className="flex-1 flex flex-col min-h-screen bg-bg-custom">
      <Header />
      <LegalContent initialTab="terms" />
      <Footer />
    </main>
  );
}
