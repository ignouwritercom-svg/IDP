import type { Metadata } from "next";
import AboutPage from "../about/page";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

// This URL serves the same content as /about, so it must declare /about as the
// canonical to avoid a "Duplicate without user-selected canonical" indexing issue.
export const metadata: Metadata = {
  alternates: { canonical: `${APP_URL}/about` },
};

export default AboutPage;
