import Link from "next/link";
import { ClerkUserButton } from "@/components/ClerkUserButton";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";

export async function Header() {
  const { userId } = await auth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-custom bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue text-white font-sora font-bold">
            DIA
          </div>
          <span className="font-sora text-lg font-black text-navy hidden sm:inline-block">
            Driving International Association
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-muted">
          <Link href="/" className="hover:text-blue transition-colors">Countries</Link>
          <Link href="/pricing" className="hover:text-blue transition-colors">Pricing</Link>
          <Link href="/blog" className="hover:text-blue transition-colors">Blog</Link>
          <Link href="/faq" className="hover:text-blue transition-colors">FAQ</Link>
          <Link href="/contact" className="hover:text-blue transition-colors">Contact</Link>
        </nav>
        <div className="flex items-center gap-4">
          {userId ? (
            <>
              <Link href="/admin" className="text-sm font-bold text-navy hover:text-blue transition-colors hidden sm:block">
                Dashboard
              </Link>
              <ClerkUserButton />
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="ghost" className="font-bold">Log in</Button>
              </Link>
              <Link href="/apply">
                <Button className="btn-primary font-bold">Apply Now</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
