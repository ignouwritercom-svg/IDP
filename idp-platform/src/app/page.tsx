import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      <Header />
      <HomeClient />
      <Footer />
    </main>
  );
}
