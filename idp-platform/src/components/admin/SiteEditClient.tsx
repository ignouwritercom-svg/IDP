"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCMS } from "@/components/CMSProvider";
import {
  Save,
  Loader2,
  Check,
  Home,
  PhoneCall,
  ShieldAlert,
  Edit3,
} from "lucide-react";

interface SiteEditClientProps {
  initialSettings: Record<string, string>;
}

export function SiteEditClient({ initialSettings }: SiteEditClientProps) {
  const router = useRouter();
  const { refetch } = useCMS();
  const [activeTab, setActiveTab] = useState<"home" | "contact" | "legal">("home");
  const [formData, setFormData] = useState<Record<string, string>>({
    // Home Defaults
    "site_edit:home:hero_eyebrow": initialSettings["site_edit:home:hero_eyebrow"] || "Recognised in 189+ Countries · All Major Car Rental Agencies Accepted",
    "site_edit:home:hero_title": initialSettings["site_edit:home:hero_title"] || "Get Your International Driving Permit in Minutes",
    "site_edit:home:hero_subtitle": initialSettings["site_edit:home:hero_subtitle"] || "Driving International Association provides a globally recognised International Driving Permit (IDP) — the essential multilingual travel document you need to drive abroad and rent vehicles at international car rental counters worldwide.",
    "site_edit:home:hero_btn_primary": initialSettings["site_edit:home:hero_btn_primary"] || "Apply for IDP Online →",
    "site_edit:home:why_heading": initialSettings["site_edit:home:why_heading"] || "Why Travellers Trust Driving International Association",
    "site_edit:home:why_subtitle": initialSettings["site_edit:home:why_subtitle"] || "We specialise exclusively in International Driving Permits — delivering the fastest, most reliable IDP assistance services for travelers globally.",
    "site_edit:home:benefit_1_title": initialSettings["site_edit:home:benefit_1_title"] || "Fast IDP Delivery",
    "site_edit:home:benefit_1_desc": initialSettings["site_edit:home:benefit_1_desc"] || "Our streamlined digital system ensures your application is processed and approved in under 2 hours, with digital delivery straight to your inbox.",
    "site_edit:home:benefit_2_title": initialSettings["site_edit:home:benefit_2_title"] || "189+ Countries Recognised",
    "site_edit:home:benefit_2_desc": initialSettings["site_edit:home:benefit_2_desc"] || "Fully compliant with the 1949 and 1968 international road traffic conventions, ensuring wide acceptance across all major destinations.",
    "site_edit:home:benefit_3_title": initialSettings["site_edit:home:benefit_3_title"] || "NFC & QR Verification",
    "site_edit:home:benefit_3_desc": initialSettings["site_edit:home:benefit_3_desc"] || "Every physical smart card includes a live NFC chip and secure QR code, enabling instant translation and verification by road authorities.",

    // Contact Defaults
    "site_edit:contact:hero_eyebrow": initialSettings["site_edit:contact:hero_eyebrow"] || "24/7 Global Support — We're Always Here",
    "site_edit:contact:hero_title": initialSettings["site_edit:contact:hero_title"] || "Contact Driving International Association",
    "site_edit:contact:hero_subtitle": initialSettings["site_edit:contact:hero_subtitle"] || "Questions about your IDP, application status, or documentation? Our team responds within 2 hours, every day of the week.",
    "site_edit:contact:call_title": initialSettings["site_edit:contact:call_title"] || "Call Us",
    "site_edit:contact:call_phone": initialSettings["site_edit:contact:call_phone"] || "+66 93 453 1077",
    "site_edit:contact:call_hours": initialSettings["site_edit:contact:call_hours"] || "Mon–Sun · 9 AM – 9 PM ICT",
    "site_edit:contact:email_title": initialSettings["site_edit:contact:email_title"] || "Email Us",
    "site_edit:contact:email_address": initialSettings["site_edit:contact:email_address"] || "info@drivinginternationalassociation.com",
    "site_edit:contact:email_desc": initialSettings["site_edit:contact:email_desc"] || "Response within 2 business hours",
    "site_edit:contact:form_title": initialSettings["site_edit:contact:form_title"] || "Send Us a Message",
    "site_edit:contact:form_subtitle": initialSettings["site_edit:contact:form_subtitle"] || "Fill in the details below and our team will get back to you promptly. All enquiries are fully confidential.",
    "site_edit:contact:address_title": initialSettings["site_edit:contact:address_title"] || "Official Address",
    "site_edit:contact:address_value": initialSettings["site_edit:contact:address_value"] || "Driving International Association\n120 Moo 3 Chaengwattana Road\nLak Si, Bangkok 10210, Thailand",

    // Legal Defaults
    "site_edit:legal:refunds_intro": initialSettings["site_edit:legal:refunds_intro"] || "Everything in one place — Driving International Association's complete policy framework for International Driving Permit services.",
    "site_edit:legal:privacy_intro": initialSettings["site_edit:legal:privacy_intro"] || "We value your privacy and security. This policy outlines how we handle and protect your personal information.",
    "site_edit:legal:disclaimer_intro": initialSettings["site_edit:legal:disclaimer_intro"] || "Important notice about the legal standing, scope, and use cases of the documentation provided by DIA.",
    "site_edit:legal:terms_intro": initialSettings["site_edit:legal:terms_intro"] || "Please read these Terms & Conditions carefully before using our platform or ordering an IDP.",
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key: string, val: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: val,
    }));
    setSuccess(false);
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess(false);

      const payload = Object.entries(formData).map(([key, value]) => ({
        key,
        value,
      }));

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save settings");
      }

      setSuccess(true);
      await refetch();
      router.refresh();
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to update CMS settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl flex items-center gap-2">
            <Edit3 className="w-6 h-6 text-blue" />
            CMS Site Edit
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Modify texts, badges, benefits, and support coordinates visible across the live site.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue text-white text-xs font-semibold rounded-xl hover:bg-blue-600 disabled:bg-slate-300 transition-all shadow-md shadow-blue/10"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : success ? (
            <Check className="w-4 h-4 text-green-300" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "Saving Changes..." : success ? "Saved Successfully!" : "Save CMS Settings"}
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl font-semibold">
          CMS settings saved successfully and live content updated!
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1 bg-slate-50 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "home"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <Home className="w-4 h-4" />
          Home Page
        </button>
        <button
          onClick={() => setActiveTab("contact")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "contact"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          Contact Page
        </button>
        <button
          onClick={() => setActiveTab("legal")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "legal"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Legal Policies
        </button>
      </div>

      {/* Forms Container */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        {activeTab === "home" && (
          <div className="space-y-6">
            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2">
              Hero Section Content
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Hero Eyebrow (Badge)</label>
                <input
                  type="text"
                  value={formData["site_edit:home:hero_eyebrow"]}
                  onChange={(e) => handleChange("site_edit:home:hero_eyebrow", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Hero Button Label</label>
                <input
                  type="text"
                  value={formData["site_edit:home:hero_btn_primary"] || ""}
                  onChange={(e) => handleChange("site_edit:home:hero_btn_primary", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500">Hero Title</label>
                <input
                  type="text"
                  value={formData["site_edit:home:hero_title"]}
                  onChange={(e) => handleChange("site_edit:home:hero_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500">Hero Subtitle</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:home:hero_subtitle"]}
                  onChange={(e) => handleChange("site_edit:home:hero_subtitle", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>
            </div>

            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2 mt-8">
              Why Choose Us Section
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500">Section Heading</label>
                <input
                  type="text"
                  value={formData["site_edit:home:why_heading"] || ""}
                  onChange={(e) => handleChange("site_edit:home:why_heading", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
                <label className="text-xs font-bold text-slate-500 mt-2">Section Subtitle</label>
                <textarea
                  rows={2}
                  value={formData["site_edit:home:why_subtitle"] || ""}
                  onChange={(e) => handleChange("site_edit:home:why_subtitle", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>
              {/* Benefit 1 */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                <label className="text-xs font-black text-blue">Benefit 1 Title</label>
                <input
                  type="text"
                  value={formData["site_edit:home:benefit_1_title"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_1_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Benefit 1 Description</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:home:benefit_1_desc"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_1_desc", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue resize-none"
                />
              </div>
              {/* Benefit 2 */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                <label className="text-xs font-black text-blue">Benefit 2 Title</label>
                <input
                  type="text"
                  value={formData["site_edit:home:benefit_2_title"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_2_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Benefit 2 Description</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:home:benefit_2_desc"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_2_desc", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue resize-none"
                />
              </div>
              {/* Benefit 3 */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50 md:col-span-2">
                <label className="text-xs font-black text-blue">Benefit 3 Title</label>
                <input
                  type="text"
                  value={formData["site_edit:home:benefit_3_title"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_3_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Benefit 3 Description</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:home:benefit_3_desc"]}
                  onChange={(e) => handleChange("site_edit:home:benefit_3_desc", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "contact" && (
          <div className="space-y-6">
            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2">
              Hero Section Content
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Hero Eyebrow (Badge)</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:hero_eyebrow"]}
                  onChange={(e) => handleChange("site_edit:contact:hero_eyebrow", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Hero Title</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:hero_title"]}
                  onChange={(e) => handleChange("site_edit:contact:hero_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500">Hero Subtitle</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:contact:hero_subtitle"]}
                  onChange={(e) => handleChange("site_edit:contact:hero_subtitle", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>
            </div>

            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2 mt-8">
              Quick Contact Cards & Form Info
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Call Card */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                <label className="text-xs font-black text-blue">Call Us Card Title</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:call_title"]}
                  onChange={(e) => handleChange("site_edit:contact:call_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Phone Number</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:call_phone"]}
                  onChange={(e) => handleChange("site_edit:contact:call_phone", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Support Hours Detail</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:call_hours"]}
                  onChange={(e) => handleChange("site_edit:contact:call_hours", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
              </div>

              {/* Email Card */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                <label className="text-xs font-black text-blue">Email Us Card Title</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:email_title"]}
                  onChange={(e) => handleChange("site_edit:contact:email_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Email Address</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:email_address"]}
                  onChange={(e) => handleChange("site_edit:contact:email_address", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Email Response Time</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:email_desc"]}
                  onChange={(e) => handleChange("site_edit:contact:email_desc", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
              </div>

              {/* Address Card */}
              <div className="flex flex-col gap-1.5 border border-slate-100 p-4 rounded-2xl bg-slate-50/50">
                <label className="text-xs font-black text-blue">Address Box Title</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:address_title"] || ""}
                  onChange={(e) => handleChange("site_edit:contact:address_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue"
                />
                <label className="text-[10px] font-bold text-slate-500 mt-2">Official Address Value</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:contact:address_value"] || ""}
                  onChange={(e) => handleChange("site_edit:contact:address_value", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium bg-white outline-none focus:border-blue resize-none"
                />
              </div>

              {/* Form Title & Subtitle */}
              <div className="flex flex-col gap-1.5 md:col-span-2 mt-4">
                <label className="text-xs font-bold text-slate-500">Contact Form Title</label>
                <input
                  type="text"
                  value={formData["site_edit:contact:form_title"]}
                  onChange={(e) => handleChange("site_edit:contact:form_title", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500">Contact Form Subtitle</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:contact:form_subtitle"]}
                  onChange={(e) => handleChange("site_edit:contact:form_subtitle", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "legal" && (
          <div className="space-y-6">
            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2">
              Legal Policy Intros
            </h3>
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Refunds Policy Intro Paragraph</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:legal:refunds_intro"]}
                  onChange={(e) => handleChange("site_edit:legal:refunds_intro", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Privacy Policy Intro Paragraph</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:legal:privacy_intro"]}
                  onChange={(e) => handleChange("site_edit:legal:privacy_intro", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Disclaimer Intro Paragraph</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:legal:disclaimer_intro"]}
                  onChange={(e) => handleChange("site_edit:legal:disclaimer_intro", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Terms & Conditions Intro Paragraph</label>
                <textarea
                  rows={3}
                  value={formData["site_edit:legal:terms_intro"]}
                  onChange={(e) => handleChange("site_edit:legal:terms_intro", e.target.value)}
                  className="p-3 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue resize-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
