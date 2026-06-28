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

export function ClerkProvider({ children, ...props }: any) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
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
  return ClerkReal.useAuth();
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
  return ClerkReal.useUser();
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
  return <ClerkReal.UserButton {...props} />;
}
