import { ContactClientPage } from "./ContactClientPage";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("contact");
}

export default function ContactPage() {
  return <ContactClientPage />;
}
