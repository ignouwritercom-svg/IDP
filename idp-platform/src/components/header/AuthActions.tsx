"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { GuestDesktopAuth, GuestMobileAuth } from "./GuestActions";

const AccountActions = dynamic(() => import("./AuthenticatedActions"), {
  ssr: false,
});

export function hasAccountCookie(cookie: string): boolean {
  return cookie.split(";").some((part) => {
    const [name, ...values] = part.trim().split("=");
    const value = values.join("=");
    if (!value) return false;
    return (
      /^__session(?:_.+)?$/.test(name) ||
      name === "clerk-db-session" ||
      (/^__client_uat(?:_.+)?$/.test(name) && Number(value) > 0)
    );
  });
}

function useAccountControls() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    // This is a loading hint only. The SDK and server still validate the session.
    const detect = () =>
      setEnabled(
        process.env.NODE_ENV === "development" ||
          hasAccountCookie(document.cookie),
      );
    detect();
    window.addEventListener("focus", detect);
    document.addEventListener("visibilitychange", detect);
    return () => {
      window.removeEventListener("focus", detect);
      document.removeEventListener("visibilitychange", detect);
    };
  }, []);
  return enabled;
}

export function DesktopAuth() {
  const enabled = useAccountControls();
  return enabled ? <AccountActions /> : <GuestDesktopAuth />;
}

export function MobileAuth({ onCloseMobile }: { onCloseMobile: () => void }) {
  const enabled = useAccountControls();
  return enabled ? (
    <AccountActions mobile onCloseMobile={onCloseMobile} />
  ) : (
    <GuestMobileAuth onCloseMobile={onCloseMobile} />
  );
}
