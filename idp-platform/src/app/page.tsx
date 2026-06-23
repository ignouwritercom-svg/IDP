import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("home");
}

export default function Home() {
  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      <Header />
      <HomeClient />
      <Footer />
    </main>
  );
}
