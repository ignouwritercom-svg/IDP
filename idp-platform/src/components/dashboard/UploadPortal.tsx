"use client";

import { useState } from "react";
import { DocumentUploader } from "@/components/application/DocumentUploader";
import { CheckCircle } from "lucide-react";

type Application = {
  id: string;
  productType: string;
  validity: number;
  status: string;
  passportUrl: string | null;
  licenseUrl: string | null;
  profilePhotoUrl: string | null;
};

export function UploadPortal({ applications }: { applications: Application[] }) {
  const [successId, setSuccessId] = useState<string | null>(null);
  const [uploads, setUploads] = useState<Record<string, { passportKey?: string; licenseKey?: string; profileKey?: string }>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);

  if (applications.length === 0) {
    return (
      <div className="bg-white border border-border-custom rounded-2xl p-10 text-center">
        <p className="text-muted text-sm">No applications pending document upload.</p>
      </div>
    );
  }

  const setUpload = (id: string, field: string, key: string) => {
    setUploads((prev) => ({ ...prev, [id]: { ...prev[id], [field]: key } }));
  };

  const handleSubmit = async (app: Application) => {
    const u = uploads[app.id] || {};
    setSubmitting(app.id);
    await fetch(`/api/applications/${app.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        passportUrl: u.passportKey ?? app.passportUrl,
        licenseUrl: u.licenseKey ?? app.licenseUrl,
        profilePhotoUrl: u.profileKey ?? app.profilePhotoUrl,
        status: "UNDER_REVIEW",
      }),
    });
    setSubmitting(null);
    setSuccessId(app.id);
  };

  return (
    <div className="space-y-6">
      {applications.map((app) => {
        const u = uploads[app.id] || {};
        const allDone =
          (u.passportKey || app.passportUrl) &&
          (u.licenseKey || app.licenseUrl) &&
          (u.profileKey || app.profilePhotoUrl);

        if (successId === app.id) {
          return (
            <div key={app.id} className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-center gap-4">
              <CheckCircle className="w-8 h-8 text-green-600 shrink-0" />
              <div>
                <p className="font-bold text-green-800">Documents submitted!</p>
                <p className="text-sm text-green-600">We&apos;ll review your application within 24 hours.</p>
              </div>
            </div>
          );
        }

        return (
          <div key={app.id} className="bg-white border border-border-custom rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-sora font-black text-navy">{app.productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"} — {app.validity}yr</p>
                <p className="text-xs text-muted">#{app.id.slice(-8).toUpperCase()}</p>
              </div>
              <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${app.status === "UNDER_REVIEW" ? "bg-blue/10 text-blue" : "bg-yellow-100 text-yellow-800"}`}>
                {app.status === "UNDER_REVIEW" ? "Under Review" : "Pending"}
              </span>
            </div>

            <DocumentUploader
              label="Profile Photo"
              fieldName="profile"
              applicationId={app.id}
              folder="profiles"
              onUploadComplete={(_, key) => setUpload(app.id, "profileKey", key)}
            />
            <DocumentUploader
              label="Driving License (Front)"
              fieldName="license"
              applicationId={app.id}
              folder="licenses"
              onUploadComplete={(_, key) => setUpload(app.id, "licenseKey", key)}
            />
            <DocumentUploader
              label="Driving License (Back)"
              fieldName="passport"
              applicationId={app.id}
              folder="passports"
              onUploadComplete={(_, key) => setUpload(app.id, "passportKey", key)}
            />

            <button
              onClick={() => handleSubmit(app)}
              disabled={!allDone || submitting === app.id}
              className="btn-primary w-full py-3 disabled:opacity-50"
            >
              {submitting === app.id ? "Submitting..." : "Submit for Review →"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
