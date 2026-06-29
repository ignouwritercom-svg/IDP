"use client";

import React from "react";
import * as ClerkReal from "@clerk/nextjs";

const isDev = process.env.NODE_ENV === "development";

function isLocalHost() {
  if (typeof window !== "undefined") {
    const hn = window.location.hostname;
    return hn === "localhost" || hn === "127.0.0.1" || hn.startsWith("192.168.");
  }
  return false;
}

let clerkInitialized = false;

export function ClerkProvider({ children, ...props }: any) {
  const [mounted, setMounted] = React.useState(false);
  const [clerkReady, setClerkReady] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    
    if (isLocalHost() || isDev) {
      clerkInitialized = true;
      setClerkReady(true);
      return;
    }

    // Check if we should mount immediately or defer
    const isPublic = !window.location.pathname.startsWith("/dashboard") && 
                     !window.location.pathname.startsWith("/admin") &&
                     !window.location.pathname.startsWith("/sign-in") &&
                     !window.location.pathname.startsWith("/sign-up");
                     
    const hasSession = document.cookie.includes("__session") || document.cookie.includes("clerk-db-session");

    if (!isPublic || hasSession) {
      clerkInitialized = true;
      setClerkReady(true);
    } else {
      // Defer Clerk initialization until user interaction or timeout to optimize FCP/LCP/TBT
      const loadClerk = () => {
        clerkInitialized = true;
        setClerkReady(true);
      };
      
      let loaded = false;
      const triggerLoad = () => {
        if (loaded) return;
        loaded = true;
        loadClerk();
        
        // Clean up listeners
        window.removeEventListener("scroll", triggerLoad);
        window.removeEventListener("mousemove", triggerLoad);
        window.removeEventListener("touchstart", triggerLoad);
      };

      // Add scroll/interaction listeners
      window.addEventListener("scroll", triggerLoad, { passive: true });
      window.addEventListener("mousemove", triggerLoad, { passive: true });
      window.addEventListener("touchstart", triggerLoad, { passive: true });

      // Fallback timeout to ensure it eventually loads
      const timeoutId = setTimeout(triggerLoad, 3000);

      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener("scroll", triggerLoad);
        window.removeEventListener("mousemove", triggerLoad);
        window.removeEventListener("touchstart", triggerLoad);
      };
    }
  }, []);

  if (isDev) {
    return <>{children}</>;
  }

  // During SSR, render children directly
  if (!mounted) {
    return <>{children}</>;
  }

  // On client, if running locally, bypass Clerk to avoid SSL handshake hangs
  if (isLocalHost()) {
    return <>{children}</>;
  }

  if (!clerkReady) {
    return <>{children}</>;
  }

  return <ClerkReal.ClerkProvider {...props}>{children}</ClerkReal.ClerkProvider>;
}

export function useAuth() {
  if (isDev || isLocalHost()) {
    return {
      userId: "dev_mock_admin",
      isLoaded: true,
      isSignedIn: true,
      signOut: () => {},
    };
  }

  if (!clerkInitialized) {
    return {
      userId: null,
      isLoaded: false,
      isSignedIn: false,
      signOut: () => {},
    };
  }

  try {
    return ClerkReal.useAuth();
  } catch (err) {
    return {
      userId: null,
      isLoaded: false,
      isSignedIn: false,
      signOut: () => {},
    };
  }
}

export function useUser() {
  if (isDev || isLocalHost()) {
    const mockUser = {
      id: "dev_mock_admin",
      fullName: "Admin User",
      firstName: "Admin",
      lastName: "User",
      primaryEmailAddress: {
        emailAddress: process.env.ADMIN_EMAIL || "diaofficial101@gmail.com",
      },
      publicMetadata: {
        role: "admin",
      },
    };
    return {
      user: mockUser,
      isLoaded: true,
      isSignedIn: true,
    };
  }

  if (!clerkInitialized) {
    return {
      user: null,
      isLoaded: false,
      isSignedIn: false,
    };
  }

  try {
    return ClerkReal.useUser();
  } catch (err) {
    return {
      user: null,
      isLoaded: false,
      isSignedIn: false,
    };
  }
}

export function UserButton(props: any) {
  if (isDev || isLocalHost()) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-blue text-white flex items-center justify-center font-bold text-xs">
          A
        </div>
      </div>
    );
  }

  if (!clerkInitialized) {
    return <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />;
  }

  return <ClerkReal.UserButton {...props} />;
}
