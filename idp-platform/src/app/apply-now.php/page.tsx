import ApplyNowPage, { metadata as applyNowMetadata } from "../apply-now/page";
import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const metadata: Metadata = {
  ...applyNowMetadata,
  alternates: {
    canonical: `${APP_URL}/apply-now`,
  },
  robots: { index: false, follow: false },
};

export default ApplyNowPage;
