import PricingClient from "./PricingClient";
import { getSeoMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("pricing");
}

export default function PricingPage() {
  return <PricingClient />;
}
