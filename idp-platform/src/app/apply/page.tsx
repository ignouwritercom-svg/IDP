import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { ApplicationForm } from "@/components/application/ApplicationForm";

export const metadata = {
  title: "Apply for IDP — Driving International Association",
  description: "Apply for your International Driving Permit online. Takes 5 minutes.",
};

export default async function ApplyPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/apply");

  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      <Header />
      <ApplicationForm />
      {/* WhatsApp float */}
      <a
        href="https://wa.me/66934531077"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-50 bg-[#25D366] text-white text-xs font-black px-4 py-3 rounded-full shadow-lg shadow-green-500/30 flex items-center gap-2 whatsapp-float"
      >
        💬 WhatsApp
      </a>
    </main>
  );
}
