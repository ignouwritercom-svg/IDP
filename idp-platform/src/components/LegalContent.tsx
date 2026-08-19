"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useCMS } from "@/components/CMSProvider";
import { 
  ShieldCheck, 
  Lock, 
  Scale, 
  FileText, 
  Search, 
  Mail, 
  Phone, 
  Check, 
  AlertTriangle, 
  XCircle, 
  Info, 
  ArrowRight,
  Clock,
  Compass,
  MessageSquare
} from "lucide-react";

// TypeScript Interfaces
interface ClauseCallout {
  type: string;
  text: string;
}

interface Clause {
  id: string;
  number: string;
  title: string;
  body: string;
  points?: string[];
  callouts?: ClauseCallout[];
  tableType?: "delivery";
  extraText?: string;
}

interface Policy {
  title: string;
  lastUpdated: string;
  intro: string;
  clauses: Clause[];
}

// Tab types
export type PolicyTab = "refunds" | "privacy" | "disclaimer" | "terms";

interface LegalContentProps {
  initialTab?: PolicyTab;
}

// Helper to re-trigger Google Translate on freshly-rendered DOM nodes.
function retranslateIfNeeded() {
  const win = window as any;
  try {
    const select = document.querySelector("select.goog-te-combo") as HTMLSelectElement | null;
    if (select && select.value && select.value !== "") {
      select.dispatchEvent(new Event("change"));
      return;
    }
    if (typeof win.doGTranslate === "function") {
      const lang = select?.value || "";
      if (lang) win.doGTranslate(`en|${lang}`);
    }
  } catch (e) {
    // ignore
  }
}

export function LegalContent({ initialTab = "refunds" }: LegalContentProps) {
  const { getCmsText, cmsData } = useCMS();
  const [activeTab, setActiveTab] = useState<PolicyTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");

  // Re-trigger GT translation whenever the active tab changes.
  // Google Translate doesn't observe React re-renders, so new clause nodes
  // rendered after a tab switch remain in the original language until GT
  // is explicitly asked to re-scan the page.
  useEffect(() => {
    const timer = setTimeout(retranslateIfNeeded, 600);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Tabs metadata
  const tabs = [
    { id: "refunds", label: "Guarantees & Refund", icon: ShieldCheck, description: "Cancellation, refunds & support" },
    { id: "privacy", label: "Privacy & Security", icon: Lock, description: "Personal data & cookies policy" },
    { id: "disclaimer", label: "Legal Disclaimer", icon: Scale, description: "Nature of service & responsibilities" },
    { id: "terms", label: "Terms & Conditions", icon: FileText, description: "General terms of service agreement" },
  ] as const;

  // Policies data structured
  const policies: Record<PolicyTab, Policy> = useMemo(() => {
    return {
      refunds: {
        title: "Guarantees & Refund Policy",
        lastUpdated: "April 2026",
        intro: getCmsText("site_edit:legal:refunds_intro", "Everything in one place — Driving International Association's complete policy framework for International Driving Permit services."),
        clauses: [
          {
            id: "ref-1",
            number: "01",
            title: "Nature of Service",
            body: "Driving International Association (DIA) provides Instant Digital Translation and Facilitation Services for International Driving Permits (IDP). Since the digital certified copy of the IDP is generated and delivered to the member’s dashboard immediately upon successful payment, we follow a strict no-refund policy as a baseline, subject to the exceptions listed below.",
            callouts: [
              {
                type: "info",
                text: "DIA is committed to fair treatment of all customers. Every refund and support request is reviewed individually and resolved in the customer’s favour wherever the terms allow."
              }
            ]
          },
          {
            id: "ref-2",
            number: "02",
            title: "Acceptance Support Guarantee",
            body: "DIA issues IDPs recognized under the 1949 Geneva Convention on Road Traffic, accepted in 150+ countries worldwide. If your permit is not accepted in a country where it is commonly recognized, contact our support team with valid written proof for a thorough review.",
            points: [
              "Official rejection letter on letterhead from the authority",
              "Email from rental company, traffic authority, or transport office stating reason for rejection",
              "Stamped document or written note from any official authority",
              "Any verifiable written evidence clearly identifying the rejecting authority"
            ],
            callouts: [
              {
                type: "warning",
                text: "Verbal refusal without any written documentation cannot be accepted as valid grounds for a refund or support claim. Official written evidence is required to protect both parties fairly."
              }
            ]
          },
          {
            id: "ref-3",
            number: "03",
            title: "Delivery Time Guarantee",
            body: "After successful application submission and document approval, delivery timelines are as follows:",
            tableType: "delivery",
            callouts: [
              {
                type: "info",
                text: "Once the physical package has been dispatched and handed to the courier, delivery timelines are governed by the shipping carrier and any external factors beyond our control."
              }
            ],
            extraText: "Refund review is available when: (1) Digital IDP is not delivered within the promised timeframe due to our internal delay, or (2) Physical kit dispatch is delayed beyond 15 business days due to our error.\n\nNot covered for refund: Courier delays after dispatch, Customs, postal, or weather-related delays, or Wrong address provided by the customer."
          },
          {
            id: "ref-4",
            number: "04",
            title: "Non-Cancellable Orders",
            body: "Once an application is submitted and the digital document is issued, the service is considered consumed. Therefore, orders cannot be cancelled and no refund requests will be entertained after digital delivery has taken place.",
            callouts: [
              {
                type: "success",
                text: "You may request cancellation before your order enters any stage of processing. Contact us immediately after placing the order to maximize your chance of cancellation."
              }
            ],
            extraText: "Once any of the following steps have begun, cancellation may not be possible:",
            points: [
              "Identity or document verification has started",
              "Application is under approval review",
              "Document creation or IDP generation has begun",
              "Digital IDP has been generated or dispatched",
              "Physical kit shipment preparation has started"
            ]
          },
          {
            id: "ref-5",
            number: "05",
            title: "Accuracy of Information",
            body: "It is the sole responsibility of the applicant and member to provide accurate information including Name, Date of Birth, License Number, and all other required details. Driving International Association will not be liable for any errors or typos made by the applicant.",
            callouts: [
              {
                type: "warning",
                text: "Any request for modification after the document has been generated will be treated as a Re-issuance Request and will incur a fresh service fee. Please review all details carefully before submitting."
              }
            ]
          },
          {
            id: "ref-6",
            number: "06",
            title: "Physical Membership Kit",
            body: "The fee for the Physical + Digital IDP plan includes the cost of the International Translation Booklet, including customized printing and global shipping. Once the physical kit is dispatched, no returns or refunds are applicable for the physical component.",
            callouts: [
              {
                type: "info",
                text: "If the physical kit is lost or damaged after delivery, contact DIA support for a free replacement reprint. DIA provides free unlimited reprints on all plans."
              }
            ]
          },
          {
            id: "ref-7",
            number: "07",
            title: "Refund Eligibility",
            body: "Refund requests may be considered in these specific cases:",
            points: [
              "Duplicate payment made due to a technical error or accidental double submission",
              "System failure — if the system fails to generate the digital document even after a successful transaction",
              "Order cancelled before any processing has begun",
              "Delay in digital IDP delivery caused by our internal systems beyond the promised timeframe",
              "Verified technical issue on our end that prevented document completion before generation",
              "Official written rejection proof submitted from a recognized local authority"
            ],
            callouts: [
              {
                type: "info",
                text: "Such cases must be reported to info@drivinginternationalassociation.com within 24 hours of occurrence. Approved refunds will be credited back to the original payment source within 5–7 working days."
              }
            ]
          },
          {
            id: "ref-8",
            number: "08",
            title: "Non-Refundable Situations",
            body: "Refunds will not be issued in the following situations:",
            points: [
              "Digital IDP already generated, approved, and delivered to the customer",
              "Wrong or incomplete information submitted by the applicant",
              "Missing required documents from the customer's side",
              "Change of mind after processing begins",
              "Orders already processed or shipped",
              "Delivery delays caused by courier, customs, postal services, weather, or third parties after dispatch",
              "Verbal refusal without written proof",
              "Rejection based on local laws or authority decisions without official written evidence",
              "Customer applying for the wrong country or wrong IDP type despite clear product descriptions"
            ],
            callouts: [
              {
                type: "danger",
                text: "Once the digital IDP has been generated and sent to the customer, the order is considered fulfilled. No refund is applicable at this stage under standard circumstances."
              }
            ]
          },
          {
            id: "ref-9",
            number: "09",
            title: "How to Submit a Refund or Support Request",
            body: "To initiate a claim, please contact our support team with the following details:",
            points: [
              "Full name as entered in your application",
              "Order number or transaction reference",
              "Registered email address",
              "Clear reason for the request",
              "Supporting documents — written proof, rejection letter, payment screenshot as applicable"
            ],
            callouts: [
              {
                type: "clock",
                text: "Our team acknowledges all requests within 24 hours and completes review within 5 business days of receiving all required documents."
              }
            ]
          }
        ]
      },
      privacy: {
        title: "Privacy & Security Policy",
        lastUpdated: "April 2026",
        intro: getCmsText("site_edit:legal:privacy_intro", "We value your privacy and security. This policy outlines how we handle and protect your personal information."),
        clauses: [
          {
            id: "priv-1",
            number: "01",
            title: "Introduction",
            body: "Driving International Association (DIA) is committed to protecting your privacy. This policy explains how we handle your personal data when you use our International Driving Permit services at drivinginternationalassociation.com.",
            callouts: [
              {
                type: "success",
                text: "DIA does not sell your personal data to any third-party marketing companies. Your information is used solely to process your IDP application."
              }
            ]
          },
          {
            id: "priv-2",
            number: "02",
            title: "Data We Collect",
            body: "We collect the following information to process and verify your applications securely:",
            points: [
              "Personal Information: Full name, Date of Birth, Email address, Phone number, and Residential address for physical IDP kit delivery.",
              "Document Data: Domestic driving license details and uploaded photos (for translation purposes), Passport-size photograph (for IDP generation), and Government ID details (for identity verification)."
            ]
          },
          {
            id: "priv-3",
            number: "03",
            title: "Payment Data Security",
            body: "Your transaction details are handled with the highest level of security standards:",
            callouts: [
              {
                type: "success",
                text: "DIA does not store your card, UPI, or payment credentials. All payment data is processed securely through authorized PCI-DSS compliant payment gateways (Razorpay & Stripe USA). We accept Credit Card, Debit Card, UPI, Apple Pay, and Google Pay. DIA has no access to your complete payment credentials."
              }
            ]
          },
          {
            id: "priv-4",
            number: "04",
            title: "How We Use Your Data",
            body: "We process your personal information strictly for core service delivery and compliance:",
            points: [
              "To generate your Digital IDP Translation and Physical Membership Kit",
              "For real-time QR-based verification on our portal",
              "To communicate updates, delivery status, and renewal reminders regarding your IDP",
              "To provide customer support and process refund or support requests",
              "To comply with applicable laws and regulations"
            ]
          },
          {
            id: "priv-5",
            number: "05",
            title: "Data Security Measures",
            body: "Driving International Association takes the security of your personal data seriously. We employ industry-standard security measures to protect your information:",
            points: [
              "SSL encryption on all pages and transactions",
              "Secure servers — your license details are never stored in plain text",
              "We do not sell your data to any third-party marketing companies",
              "Payment processing handled by PCI-compliant authorized payment gateways",
              "Access to customer data restricted to authorized DIA team members only"
            ]
          },
          {
            id: "priv-6",
            number: "06",
            title: "Data Retention",
            body: "Driving International Association stores your IDP translation data to provide you with Instant Download access whenever you log in to your member dashboard. This allows you to:",
            points: [
              "Re-download your Digital IDP at any time",
              "Request free reprints of your physical booklet",
              "Access your IDP history and renewal information"
            ],
            callouts: [
              {
                type: "info",
                text: "Your data is retained for the duration of your active IDP membership. You may request data deletion by contacting info@drivinginternationalassociation.com. Note that deletion may affect your ability to access DIA services."
              }
            ]
          },
          {
            id: "priv-7",
            number: "07",
            title: "Cookies & Tracking",
            body: "Our website uses cookies to improve your browsing experience and analyze site traffic:",
            points: [
              "Essential cookies — required for core website functionality and security",
              "Analytics cookies — help us understand how visitors use our website",
              "Marketing cookies — used to show relevant advertisements (can be disabled)"
            ],
            callouts: [
              {
                type: "info",
                text: "You may disable non-essential cookies through your browser settings at any time. This will not affect your ability to apply for or access your IDP."
              }
            ]
          },
          {
            id: "priv-8",
            number: "08",
            title: "Your Rights",
            body: "As a customer of Driving International Association, you hold the following rights regarding your personal data:",
            points: [
              "Access the personal data we hold about you",
              "Request correction of inaccurate personal data",
              "Request deletion of your data (subject to legal obligations)",
              "Withdraw consent for marketing communications at any time",
              "Lodge a complaint with the relevant data protection authority"
            ],
            extraText: "To exercise any of these rights, contact us at info@drivinginternationalassociation.com."
          }
        ]
      },
      disclaimer: {
        title: "Legal Disclaimer",
        lastUpdated: "April 2026",
        intro: getCmsText("site_edit:legal:disclaimer_intro", "Important notice about the legal standing, scope, and use cases of the documentation provided by DIA."),
        clauses: [
          {
            id: "disc-1",
            number: "01",
            title: "Non-Governmental Entity",
            body: "Driving International Association (DIA) is a private membership-based association and is not affiliated with, or a part of, any Government agency, national transport authority, or government ministry in any country. DIA provides professional certified translation and facilitation services for international travelers worldwide.",
            callouts: [
              {
                type: "warning",
                text: "DIA is not a government body. Our IDP is a certified translation document — not a government-issued license. Please do not confuse DIA services with government-issued documents."
              }
            ]
          },
          {
            id: "disc-2",
            number: "02",
            title: "Purpose of Document",
            body: "The International Driving Permit (IDP) issued by Driving International Association is a Certified Translation of your domestic driving license, formatted as per the 1949 Geneva Convention and 1968 Vienna Convention on Road Traffic. It is intended to bridge the language gap for foreign authorities and car rental agencies.",
            points: [
              "Translates your license details into multiple internationally recognized languages",
              "Accepted by traffic authorities and car rental companies in 150+ countries",
              "Serves as companion documentation alongside your original national driving license",
              "Formatted per Geneva Convention 1949 and Vienna Convention 1968 standards"
            ]
          },
          {
            id: "disc-3",
            number: "03",
            title: "Original License Requirement",
            body: "The IDP issued by Driving International Association is NOT a replacement for your original driving license. It is only valid when carried along with a valid, original physical Domestic Driving License issued by your home country.",
            callouts: [
              {
                type: "danger",
                text: "Driving with an IDP alone — without your original national driving license — is not legally valid in any country. Both documents must be carried together at all times while driving abroad."
              }
            ]
          },
          {
            id: "disc-4",
            number: "04",
            title: "Acceptance Policy",
            body: "While documents issued by Driving International Association follow international standards (Article 24 of the 1949 Convention), the final acceptance of the translation rests solely with local foreign law enforcement and private car rental companies.",
            callouts: [
              {
                type: "info",
                text: "DIA does not take responsibility for any denial of service by third-party entities or local authorities abroad. Individual country laws and regulations may vary. Always verify the specific requirements of your destination country before travel."
              }
            ],
            extraText: "DIA makes every effort to ensure our IDP meets globally accepted standards. We maintain acceptance in 150+ countries and provide full support in the event of any acceptance issues."
          },
          {
            id: "disc-5",
            number: "05",
            title: "No Liability",
            body: "Driving International Association shall not be held liable for any legal issues, traffic violations, accidents, or penalties incurred by the member while driving in a foreign country. Members are advised to strictly follow all local traffic laws of the country they are visiting.",
            points: [
              "DIA is not liable for traffic violations or fines issued by foreign authorities",
              "DIA is not responsible for accidents or damage caused while driving abroad",
              "DIA does not guarantee acceptance by every individual rental company or officer",
              "DIA is not responsible for changes in local laws that may affect IDP acceptance"
            ],
            callouts: [
              {
                type: "warning",
                text: "Always carry both your original driving license and IDP. Observe all local traffic laws. Driving International Association provides the document — responsibility for lawful driving rests with the member."
              }
            ]
          },
          {
            id: "disc-6",
            number: "06",
            title: "Governing Law",
            body: "These Terms and all services provided by Driving International Association are governed by applicable international standards, including the 1949 Geneva Convention on Road Traffic and the 1968 Vienna Convention on Road Traffic. Any disputes shall be resolved through good-faith negotiation. Where formal resolution is required, disputes shall be subject to arbitration or the jurisdiction mutually agreed upon by both parties."
          }
        ]
      },
      terms: {
        title: "Terms & Conditions",
        lastUpdated: "April 2026",
        intro: getCmsText("site_edit:legal:terms_intro", "Please read these Terms & Conditions carefully before using our platform or ordering an IDP."),
        clauses: [
          {
            id: "term-1",
            number: "01",
            title: "Agreement to Terms",
            body: "By accessing or using the services of Driving International Association (DIA) at drivinginternationalassociation.com, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.",
            callouts: [
              {
                type: "info",
                text: "These Terms govern all International Driving Permit applications, purchases, and related services provided by Driving International Association."
              }
            ]
          },
          {
            id: "term-2",
            number: "02",
            title: "Service Description",
            body: "Driving International Association provides the following services:",
            points: [
              "Digital IDP — instant email delivery upon approval",
              "Physical IDP Booklet — printed and shipped to your home address",
              "IDP verification services via QR code and online portal",
              "Customer support for IDP-related queries"
            ],
            extraText: "DIA acts as a translation and facilitation service. The IDP we issue is a certified translation document and not a government-issued document. Please refer to the Legal Disclaimer tab for full details."
          },
          {
            id: "term-3",
            number: "03",
            title: "Eligibility to Apply",
            body: "To be eligible to apply for an IDP through Driving International Association, you must:",
            points: [
              "Hold a valid, unexpired national driving license from your home country",
              "Be 18 years of age or older",
              "Provide accurate, complete, and truthful information in your application",
              "Upload clear, legible photographs of required documents"
            ],
            callouts: [
              {
                type: "warning",
                text: "Applications containing false, misleading, or inaccurate information will be rejected. No refund will be issued in such cases."
              }
            ]
          },
          {
            id: "term-4",
            number: "04",
            title: "Payments & Pricing",
            body: "All prices are listed in the applicable currency at checkout. We accept Credit Card, Debit Card, UPI, PayPal, and other available payment methods. Payments are processed securely through authorized payment gateways. By completing a purchase, you agree to:",
            points: [
              "Pay the full amount displayed at checkout including any applicable taxes",
              "Provide valid payment credentials",
              "Authorize DIA to process the payment for the selected service"
            ],
            callouts: [
              {
                type: "info",
                text: "DIA does not store your complete payment information. All card and payment data is handled by PCI-DSS compliant payment processors."
              }
            ]
          },
          {
            id: "term-5",
            number: "05",
            title: "Intellectual Property",
            body: "All content on drivinginternationalassociation.com including text, images, logos, design, and code is the intellectual property of Driving International Association. You may not:",
            points: [
              "Copy, reproduce, or distribute DIA website content without written permission",
              "Use DIA’s name, logo, or branding without authorization",
              "Reverse engineer or attempt to extract DIA’s proprietary systems",
              "Use DIA content for commercial purposes without a partner agreement"
            ]
          },
          {
            id: "term-6",
            number: "06",
            title: "IDP Validity & Renewal",
            body: "IDP issued by Driving International Association is valid for the period selected at purchase — 1 year, 2 years, or 3 years — from the date of issue. Important conditions:",
            points: [
              "IDP validity cannot exceed the validity of your original driving license",
              "IDP does not auto-renew — you must apply for a new IDP upon expiry",
              "An expired IDP is not valid for driving abroad",
              "DIA will send renewal reminders before expiry as a courtesy service"
            ]
          },
          {
            id: "term-7",
            number: "07",
            title: "Partner & Affiliate Terms",
            body: "Partners and affiliates of Driving International Association agree to additional terms as outlined in the DIA Partner Program agreement. General conditions include:",
            points: [
              "Commission is paid monthly for verified, non-refunded sales only",
              "Partners must not misrepresent DIA services or make false claims",
              "DIA reserves the right to terminate partnerships for policy violations",
              "Referral links must not be used in spam or unsolicited communications"
            ]
          },
          {
            id: "term-8",
            number: "08",
            title: "Changes to Terms",
            body: "Driving International Association reserves the right to update these Terms and Conditions at any time. Updated terms will be posted on this page with a revised date. Continued use of DIA services after any updates constitutes acceptance of the revised terms.",
            extraText: "For significant changes, DIA will notify registered members via email. We recommend reviewing this page periodically.",
            callouts: [
              {
                type: "info",
                text: "These Terms were last updated: April 2026. For any questions about these terms, contact info@drivinginternationalassociation.com."
              }
            ]
          }
        ]
      }
    };
  }, [cmsData, getCmsText]);

  // Perform search filter
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;

    const query = searchQuery.toLowerCase();
    const results: Array<{
      tabId: PolicyTab;
      tabLabel: string;
      clauseId: string;
      number: string;
      title: string;
      body: string;
    }> = [];

    (Object.keys(policies) as PolicyTab[]).forEach((tabId) => {
      const policy = policies[tabId];
      policy.clauses.forEach((c) => {
        const matchesTitle = c.title.toLowerCase().includes(query);
        const matchesBody = c.body.toLowerCase().includes(query);
        const matchesPoints = c.points?.some(p => p.toLowerCase().includes(query)) || false;

        if (matchesTitle || matchesBody || matchesPoints) {
          results.push({
            tabId,
            tabLabel: tabs.find(t => t.id === tabId)?.label || "",
            clauseId: c.id,
            number: c.number,
            title: c.title,
            body: c.body
          });
        }
      });
    });

    return results;
  }, [searchQuery, policies, tabs]);

  const currentPolicy = policies[activeTab];

  return (
    <div className="flex-1 bg-[#f8fafc] pb-24">
      {/* SECTION 1: Hero Header */}
      <section className="hero-gradient text-white py-20 relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.08)_0%,transparent_50%)] pointer-events-none" />

        <div className="container mx-auto max-w-6xl px-4 text-center relative z-10">
          <div className="glass-pill inline-flex items-center px-4 py-1.5 rounded-full mb-6 text-white uppercase tracking-widest text-[11px] font-extrabold">
            DIA LEGAL CENTRE
          </div>
          <h1 className="font-sora text-white text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Guarantees, Policies & <em className="text-gold italic">Legal Info</em>
          </h1>
          <p className="max-w-2xl mx-auto text-white/80 text-base md:text-lg mb-8 leading-relaxed font-sans">
            Everything in one place — Driving International Association&apos;s complete policy framework and legal guidelines.
          </p>
          <div className="inline-flex items-center gap-2 bg-black/15 backdrop-blur-md border border-white/10 rounded-full px-5 py-2 text-xs text-white/90">
            <span className="pulse-dot" />
            <span>Official Version • Last Updated: April 2026</span>
          </div>
        </div>
      </section>

      {/* SECTION 2: Sticky Navigation & Search Bar */}
      <div className="container mx-auto max-w-6xl px-4 -mt-8 relative z-20">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-4 shadow-xl shadow-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Quick tab switcher for desktop */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && !searchQuery;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchQuery(""); // Clear search when switching tabs
                  }}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-bold font-sora transition-all duration-200 cursor-pointer ${isActive
                      ? "bg-blue text-white shadow-md shadow-blue/20"
                      : "text-slate-600 hover:text-navy hover:bg-slate-50"
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Clean Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search legal clauses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue focus:ring-1 focus:ring-blue rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold placeholder-slate-400 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 3: Main Contents */}
      <div className="container mx-auto max-w-6xl px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Side Info Cards & Navigation (4 columns) */}
          <aside className="lg:col-span-4 space-y-6">

            {/* Quick Overview Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="font-sora font-black text-navy text-base mb-4 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue" />
                Legal Navigation
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-6">
                Select a policy domain to read or search across all active policies. All documentation complies with standard global transport translation frameworks.
              </p>

              <div className="space-y-3">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id && !searchQuery;
                  return (
                    <div
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSearchQuery("");
                      }}
                      className={`group p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-3 ${isActive
                          ? "bg-slate-50/50 border-blue border-l-[4px]"
                          : "border-slate-100 bg-white hover:border-slate-200"
                        }`}
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${isActive ? "bg-blue/10 text-blue" : "bg-slate-100 text-slate-400"}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className={`font-sora font-bold text-xs truncate ${isActive ? "text-blue" : "text-navy"}`}>
                          {tab.label}
                        </h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{tab.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Need Help / Contact Card */}
            <div className="bg-gradient-to-br from-navy to-[#051c5e] text-white border border-white/10 rounded-3xl p-6 shadow-lg shadow-navy/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />

              <h3 className="font-sora font-black text-white text-base mb-2 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-green-400" />
                Need Legal Support?
              </h3>
              <p className="text-white/70 text-xs leading-relaxed mb-6">
                Our operations & legal compliance desk is open 24/7 to resolve acceptance claims, support verification, and coordinate re-prints.
              </p>

              <div className="space-y-4">
                <a
                  href="https://wa.me/66934531077"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl transition-all text-white font-semibold text-xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-green-500/20 text-green-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50">WhatsApp Hotline</p>
                    <p className="text-white font-bold">+66 93 453 1077</p>
                  </div>
                </a>

                <a
                  href="mailto:info@drivinginternationalassociation.com"
                  className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl transition-all text-white font-semibold text-xs"
                >
                  <div className="w-8 h-8 rounded-xl bg-blue/20 text-blue-300 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50">Email Support</p>
                    <p className="text-white font-bold truncate">info@drivinginternationalassociation.com</p>
                  </div>
                </a>
              </div>

              <div className="mt-6 pt-6 border-t border-white/10 text-center">
                <Link href="/contact" className="text-xs font-bold text-green-400 hover:text-green-300 inline-flex items-center gap-1.5 transition-colors">
                  Contact Support Desk <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Policy Text & Clauses Area (8 columns) */}
          <main className="lg:col-span-8 space-y-8">
            {searchResults !== null ? (
              // SEARCH RESULTS VIEW
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <h2 className="font-sora font-black text-navy text-xl">
                    Search Results ({searchResults.length})
                  </h2>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-xs text-blue hover:underline font-bold"
                  >
                    Back to Policies
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center">
                    <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="font-sora font-bold text-navy text-lg mb-2">No matching clauses found</h3>
                    <p className="text-slate-500 text-xs max-w-sm mx-auto">
                      We couldn&apos;t find any clauses matching &ldquo;{searchQuery}&rdquo;. Try using different terms or select a category from the sidebar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {searchResults.map((result) => (
                      <div
                        key={result.clauseId}
                        onClick={() => {
                          setActiveTab(result.tabId);
                          setSearchQuery("");
                          // Scroll to element after a slight delay to allow rendering
                          setTimeout(() => {
                            const el = document.getElementById(result.clauseId);
                            el?.scrollIntoView({ behavior: "smooth", block: "center" });
                          }, 100);
                        }}
                        className="bg-white border border-slate-200 hover:border-blue/40 rounded-3xl p-6 shadow-sm transition-all duration-200 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 bg-slate-100 rounded-full px-3 py-1">
                            {result.tabLabel} · Article {result.number}
                          </span>
                          <span className="text-xs text-blue group-hover:underline font-bold inline-flex items-center gap-1">
                            View clause <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                        <h4 className="font-sora font-black text-navy text-sm mb-2">
                          {result.title}
                        </h4>
                        <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">
                          {result.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              // REGULAR POLICY VIEW
              <div className="space-y-6">
                {/* Header info */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-blue/10 rounded-2xl text-blue">
                      {(() => {
                        const tabMeta = tabs.find(t => t.id === activeTab);
                        if (!tabMeta) return null;
                        const Icon = tabMeta.icon;
                        return <Icon className="w-6 h-6" />;
                      })()}
                    </div>
                    <div>
                      <h2 className="font-sora font-black text-navy text-2xl">
                        {currentPolicy.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">Last updated: {currentPolicy.lastUpdated}</p>
                    </div>
                  </div>
                  <p className="text-slate-500 text-xs md:text-sm leading-relaxed border-t border-slate-100 pt-4">
                    {currentPolicy.intro}
                  </p>
                </div>

                {/* List of Clauses */}
                <div className="space-y-6">
                  {currentPolicy.clauses.map((clause) => (
                    <article
                      id={clause.id}
                      key={clause.id}
                      className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:border-slate-300 scroll-mt-28"
                    >
                      {/* Title & Number */}
                      <div className="flex items-start gap-4 mb-4">
                        <span className="font-sora font-black text-blue/20 text-3xl leading-none select-none">
                          {clause.number}
                        </span>
                        <div>
                          <h3 className="font-sora font-black text-navy text-lg md:text-xl">
                            {clause.title}
                          </h3>
                        </div>
                      </div>

                      {/* Body Paragraph */}
                      <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-sans whitespace-pre-line">
                        {clause.body}
                      </p>

                      {/* Delivery timelines table */}
                      {clause.tableType === "delivery" && (
                        <div className="overflow-x-auto my-6 border border-slate-100 rounded-2xl shadow-inner">
                          <table className="min-w-full divide-y divide-slate-100 text-xs md:text-sm">
                            <thead className="bg-slate-50 text-navy font-bold font-sora">
                              <tr>
                                <th className="px-4 py-3 text-left">Permit Type</th>
                                <th className="px-4 py-3 text-left">Fulfillment Method</th>
                                <th className="px-4 py-3 text-left">Delivery SLA</th>
                                <th className="px-4 py-3 text-left">Status</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100 text-slate-500 font-sans">
                              <tr>
                                <td className="px-4 py-3.5 font-bold text-navy">Digital IDP</td>
                                <td className="px-4 py-3.5">Email dispatch</td>
                                <td className="px-4 py-3.5">Within promised processing time after approval</td>
                                <td className="px-4 py-3.5">
                                  <span className="bg-emerald-50 text-emerald-600 border border-emerald-200/50 text-[10px] px-2.5 py-1 rounded-full font-black uppercase">
                                    Instant / Fast
                                  </span>
                                </td>
                              </tr>
                              <tr>
                                <td className="px-4 py-3.5 font-bold text-navy">Physical IDP Kit</td>
                                <td className="px-4 py-3.5">Global courier</td>
                                <td className="px-4 py-3.5">Dispatched within 15 business days after approval</td>
                                <td className="px-4 py-3.5">
                                  <span className="bg-blue/5 text-blue border border-blue/20 text-[10px] px-2.5 py-1 rounded-full font-black uppercase">
                                    Standard Shipping
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Points / list items */}
                      {clause.points && (
                        <ul className="mt-4 space-y-2.5">
                          {clause.points.map((point, index) => (
                            <li key={index} className="flex items-start gap-2.5 text-slate-500 text-xs md:text-sm leading-relaxed">
                              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Extra description text */}
                      {clause.extraText && (
                        <p className="text-slate-600 text-xs md:text-sm leading-relaxed font-sans mt-4 whitespace-pre-line">
                          {clause.extraText}
                        </p>
                      )}

                      {/* Callout Blocks */}
                      {clause.callouts && (
                        <div className="mt-6 space-y-3">
                          {clause.callouts.map((callout, index) => {
                            const styles = {
                              info: {
                                border: "border-blue-500/20",
                                bg: "bg-blue-50/40",
                                text: "text-blue-800",
                                icon: Info,
                                iconColor: "text-blue",
                              },
                              warning: {
                                border: "border-amber-500/20",
                                bg: "bg-amber-50/40",
                                text: "text-amber-800",
                                icon: AlertTriangle,
                                iconColor: "text-amber-600",
                              },
                              danger: {
                                border: "border-rose-500/20",
                                bg: "bg-rose-50/40",
                                text: "text-rose-800",
                                icon: XCircle,
                                iconColor: "text-rose-600",
                              },
                              success: {
                                border: "border-emerald-500/20",
                                bg: "bg-emerald-50/40",
                                text: "text-emerald-800",
                                icon: ShieldCheck,
                                iconColor: "text-emerald-600",
                              },
                              clock: {
                                border: "border-indigo-500/20",
                                bg: "bg-indigo-50/40",
                                text: "text-indigo-800",
                                icon: Clock,
                                iconColor: "text-indigo-600",
                              }
                            }[callout.type as "info" | "warning" | "danger" | "success" | "clock"] || {
                              border: "border-slate-200",
                              bg: "bg-slate-50",
                              text: "text-slate-700",
                              icon: Info,
                              iconColor: "text-slate-500",
                            };

                            const CalloutIcon = styles.icon;

                            return (
                              <div
                                key={index}
                                className={`flex items-start gap-3 p-4 rounded-2xl border ${styles.border} ${styles.bg}`}
                              >
                                <CalloutIcon className={`w-5 h-5 shrink-0 mt-0.5 ${styles.iconColor}`} />
                                <p className={`text-xs md:text-sm font-semibold leading-relaxed ${styles.text}`}>
                                  {callout.text}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
