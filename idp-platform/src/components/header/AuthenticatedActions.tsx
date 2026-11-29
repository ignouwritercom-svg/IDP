"use client";

import Link from "next/link";
import { ClerkProvider, useAuth, useUser, UserButton } from "@/lib/clerk";
import { LayoutDashboard } from "lucide-react";
import { GuestDesktopAuth, GuestMobileAuth } from "./GuestActions";

// The auth boundary belongs to account controls, never the public page body.
export default function AccountActions({
  mobile = false,
  onCloseMobile = () => {},
}: {
  mobile?: boolean;
  onCloseMobile?: () => void;
}) {
  return (
    <ClerkProvider>
      {mobile ? (
        <MobileAuthInner onCloseMobile={onCloseMobile} />
      ) : (
        <DesktopAuthInner />
      )}
    </ClerkProvider>
  );
}

function DesktopAuthInner() {
  const { userId } = useAuth();
  const { user } = useUser();
  if (!userId) return <GuestDesktopAuth />;
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdmin = userEmail === "diaofficial101@gmail.com";
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <div className="hidden md:flex items-center gap-3">
      <Link
        href={dashboardHref}
        className="flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 transition-all rounded-lg px-3.5 py-2 border border-white/10 animate-fade-in"
      >
        <LayoutDashboard className="w-3.5 h-3.5" />
        {isAdmin ? "Admin Panel" : "Dashboard"}
      </Link>
      <UserButton />
    </div>
  );
}

function MobileAuthInner({ onCloseMobile }: { onCloseMobile: () => void }) {
  const { userId } = useAuth();
  const { user } = useUser();
  if (!userId) return <GuestMobileAuth onCloseMobile={onCloseMobile} />;
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdmin = userEmail === "diaofficial101@gmail.com";
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <div className="flex items-center justify-between bg-white/5 rounded-xl p-4 animate-fade-in w-full text-left">
      <div className="flex items-center gap-3">
        <UserButton />
        <span className="text-white font-bold text-sm">My Account</span>
      </div>
      <Link
        href={dashboardHref}
        onClick={onCloseMobile}
        className="text-xs font-bold text-white bg-blue rounded-lg px-3 py-2"
      >
        {isAdmin ? "Admin Dashboard" : "Dashboard"}
      </Link>
    </div>
  );
}
