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

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary px-8 py-2.5 text-sm"
      >
        {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
      </button>
    </div>
  );
}
