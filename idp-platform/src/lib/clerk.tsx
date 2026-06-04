"use client";

import React from "react";
import * as ClerkReal from "@clerk/nextjs";

const isDev = process.env.NODE_ENV === "development";

export function ClerkProvider({ children, ...props }: any) {
  if (isDev) {
    return <>{children}</>;
  }
  return <ClerkReal.ClerkProvider {...props}>{children}</ClerkReal.ClerkProvider>;
}

export function useAuth() {
  if (isDev) {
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
  if (isDev) {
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
  if (isDev) {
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
