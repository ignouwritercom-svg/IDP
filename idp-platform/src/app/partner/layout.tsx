import { ClerkProvider } from "@/lib/clerk";

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
