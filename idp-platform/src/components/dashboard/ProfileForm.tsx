"use client";

import { useState } from "react";

export function ProfileForm({
  userId,
  initialData,
}: {
  userId: string;
  initialData: { name: string; phone: string; country: string };
}) {
  const [data, setData] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    setPasswordSaving(true);
    setPasswordError("");
    setPasswordSuccess(false);

    try {
      const res = await fetch("/api/user/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to update password");
      }
      setPasswordSuccess(true);
      setNewPassword("");
    } catch (err: any) {
      setPasswordError(err.message || "An error occurred");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold mb-1">Full Name</label>
          <input
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className="w-full border border-border-custom rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Phone Number</label>
          <input
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            className="w-full border border-border-custom rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Country</label>
          <input
            value={data.country}
            onChange={(e) => setData({ ...data, country: e.target.value })}
            className="w-full border border-border-custom rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary px-8 py-2.5 text-sm"
        >
          {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="border-t border-border-custom pt-6 mt-6">
        <h3 className="font-sora font-black text-navy text-base mb-4">Change Password</h3>
        <div className="max-w-md space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1">New Password</label>
            <input
              type="password"
              placeholder="Enter new 8+ character password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-border-custom rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue"
            />
          </div>

          {passwordError && (
            <p className="text-red-500 text-xs font-bold">{passwordError}</p>
          )}
          {passwordSuccess && (
            <p className="text-green-600 text-xs font-bold">✓ Password changed successfully!</p>
          )}

          <button
            onClick={handlePasswordChange}
            disabled={passwordSaving || !newPassword}
            className="btn-secondary px-8 py-2.5 text-sm disabled:opacity-50"
          >
            {passwordSaving ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}
