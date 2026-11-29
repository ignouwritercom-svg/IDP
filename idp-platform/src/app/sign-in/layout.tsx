import { ClerkProvider } from "@/lib/clerk";

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
