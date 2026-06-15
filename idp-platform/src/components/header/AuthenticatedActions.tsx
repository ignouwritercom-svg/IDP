"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ClerkProvider, useAuth, useUser, UserButton } from "@/lib/clerk";
import { LayoutDashboard, ChevronDown, UserCircle2, Briefcase } from "lucide-react";

export function DesktopAuth() {
  return (
    <ClerkProvider>
      <DesktopAuthInner />
    </ClerkProvider>
  );
}

function DesktopAuthInner() {
  const { userId } = useAuth();
  const { user } = useUser();
  const [signInDropdownOpen, setSignInDropdownOpen] = useState(false);
  const signInDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (signInDropdownRef.current && !signInDropdownRef.current.contains(e.target as Node)) {
        setSignInDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!userId) {
    return (
      <div className="relative hidden md:block" ref={signInDropdownRef}>
        <button
          onClick={() => setSignInDropdownOpen((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white bg-white/10 hover:bg-white/20 transition-all rounded-lg px-3.5 py-2 border border-white/10"
        >
          Sign In
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${signInDropdownOpen ? "rotate-180" : ""}`} />
        </button>

        {signInDropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-border-custom overflow-hidden z-50 animate-fade-in text-left">
            <div className="px-4 pt-3 pb-2 text-left">
              <p className="text-[9px] font-black text-muted uppercase tracking-wider">Sign in as</p>
            </div>
            {/* User/Traveler */}
            <Link
              href="/sign-in"
              onClick={() => setSignInDropdownOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-bg-custom transition-colors group"
            >
              <div className="w-8 h-8 rounded-xl bg-blue/10 flex items-center justify-center shrink-0 group-hover:bg-blue/20 transition-colors">
                <UserCircle2 className="w-4 h-4 text-blue" />
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-navy">Sign In as User</p>
                <p className="text-[10px] text-muted font-bold">Manage your IDP applications</p>
              </div>
            </Link>
            <div className="mx-4 border-t border-border-custom" />
            {/* Partner */}
            <Link
              href="/partner"
              onClick={() => setSignInDropdownOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-bg-custom transition-colors group"
            >
              <div className="w-8 h-8 rounded-xl bg-yellow-500/10 flex items-center justify-center shrink-0 group-hover:bg-yellow-500/20 transition-colors">
                <Briefcase className="w-4 h-4 text-yellow-600" />
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-navy">Sign In as Partner</p>
                <p className="text-[10px] text-muted font-bold">Access partner dashboard & earnings</p>
              </div>
            </Link>
            <div className="p-3 bg-bg-custom">
              <Link
                href="/apply-now"
                onClick={() => setSignInDropdownOpen(false)}
                className="block w-full text-center bg-navy text-white font-black text-xs py-2 rounded-xl hover:bg-blue transition-colors"
              >
                Apply for IDP →
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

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

export function MobileAuth({ onCloseMobile }: { onCloseMobile: () => void }) {
  return (
    <ClerkProvider>
      <MobileAuthInner onCloseMobile={onCloseMobile} />
    </ClerkProvider>
  );
}

function MobileAuthInner({ onCloseMobile }: { onCloseMobile: () => void }) {
  const { userId } = useAuth();
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const isAdmin = userEmail === "diaofficial101@gmail.com";
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";

  if (!userId) {
    return (
      <>
        <p className="text-[10px] font-black text-white/45 uppercase tracking-wider text-left">Sign in as</p>
        {/* User Sign In */}
        <Link
          href="/sign-in"
          onClick={onCloseMobile}
          className="flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl px-4 py-3 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-blue/20 flex items-center justify-center shrink-0">
            <UserCircle2 className="w-4 h-4 text-blue-300" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black text-white">Sign In as User</p>
            <p className="text-[10px] text-white/50 font-bold">Manage IDP applications</p>
          </div>
        </Link>
        {/* Partner Sign In */}
        <Link
          href="/partner"
          onClick={onCloseMobile}
          className="flex items-center gap-3 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-xl px-4 py-3 transition-all text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
            <Briefcase className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black text-white">Sign In as Partner</p>
            <p className="text-[10px] text-white/50 font-bold">Access partner dashboard</p>
          </div>
        </Link>
        {/* Apply CTA */}
        <Link
          href="/apply-now"
          onClick={onCloseMobile}
          className="text-center font-bold text-white bg-green hover:bg-green-600 rounded-xl py-3 text-sm shadow-md"
        >
          Apply Now →
        </Link>
      </>
    );
  }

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
