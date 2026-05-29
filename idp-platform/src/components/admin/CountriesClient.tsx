"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Edit, Plus, Save, X, Check, Globe, HelpCircle, AlertCircle, Loader2 } from "lucide-react";

interface CountriesClientProps {
  countries: any[];
}

export function CountriesClient({ countries }: CountriesClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [continentFilter, setContinentFilter] = useState("all");
  const [editingCountry, setEditingCountry] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form Inputs
  const [name, setName] = useState("");
  const [flag, setFlag] = useState("🏳️");
  const [continent, setContinent] = useState("Europe");
  const [convention, setConvention] = useState("GENEVA");
  const [drivingSide, setDrivingSide] = useState("RIGHT");
  const [maxValidity, setMaxValidity] = useState("3");
  const [status, setStatus] = useState("ACCEPTED");
  const [requiresPhysical, setRequiresPhysical] = useState(false);
  const [citySpeedLimit, setCitySpeedLimit] = useState("");
  const [highwaySpeedLimit, setHighwaySpeedLimit] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = countries.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesContinent = continentFilter === "all" || c.continent === continentFilter;
    return matchesSearch && matchesContinent;
  });

  const handleEditClick = (c: any) => {
    setEditingCountry(c);
    setName(c.name);
    setFlag(c.flag);
    setContinent(c.continent);
    setConvention(c.convention);
    setDrivingSide(c.drivingSide);
    setMaxValidity(c.maxValidity.toString());
    setStatus(c.status);
    setRequiresPhysical(c.requiresPhysical);
    setCitySpeedLimit(c.citySpeedLimit?.toString() || "");
    setHighwaySpeedLimit(c.highwaySpeedLimit?.toString() || "");
    setNotes(c.notes || "");
    setIsAdding(false);
  };

  const handleAddClick = () => {
    setEditingCountry(null);
    setName("");
    setFlag("🏳️");
    setContinent("Europe");
    setConvention("GENEVA");
    setDrivingSide("RIGHT");
    setMaxValidity("3");
    setStatus("ACCEPTED");
    setRequiresPhysical(false);
    setCitySpeedLimit("");
    setHighwaySpeedLimit("");
    setNotes("");
    setIsAdding(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const url = "/api/admin/countries";
      const method = isAdding ? "POST" : "PUT";
      const payload = {
        id: editingCountry?.id,
        name,
        flag,
        continent,
        convention,
        drivingSide,
        maxValidity: parseInt(maxValidity),
        status,
        requiresPhysical,
        citySpeedLimit: citySpeedLimit ? parseInt(citySpeedLimit) : null,
        highwaySpeedLimit: highwaySpeedLimit ? parseInt(highwaySpeedLimit) : null,
        notes,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Request failed");
      }

      alert(`Country ${isAdding ? "added" : "updated"} successfully!`);
      setEditingCountry(null);
      setIsAdding(false);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (c: any) => {
    try {
      const response = await fetch("/api/admin/countries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
      });
      if (!response.ok) throw new Error("Toggle status failed");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this country?")) return;
    try {
      const response = await fetch("/api/admin/countries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error("Delete failed");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl text-xs font-bold text-navy">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl font-black">Country Settings</h1>
          <p className="text-muted text-[10px]">Verify and configure country permit validities, convention formats, and driving directions.</p>
        </div>
        <button
          onClick={handleAddClick}
          className="btn-primary py-2.5 px-6 font-black flex items-center gap-1.5 self-start sm:self-auto shadow-md shadow-blue/10"
        >
          <Plus className="w-4 h-4" /> Add Country
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-border-custom rounded-3xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="w-full relative max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search country by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-border-custom rounded-xl outline-none focus:border-blue bg-bg-custom/50 focus:bg-white transition-all font-bold"
          />
        </div>

        <select
          value={continentFilter}
          onChange={(e) => setContinentFilter(e.target.value)}
          className="border border-border-custom bg-white rounded-xl px-3 py-2.5 font-bold text-navy outline-none focus:border-blue"
        >
          <option value="all">All Continents</option>
          <option value="Europe">Europe</option>
          <option value="Asia">Asia</option>
          <option value="North America">North America</option>
          <option value="South America">South America</option>
          <option value="Africa">Africa</option>
          <option value="Oceania">Oceania</option>
        </select>
      </div>

      {/* Grid */}
      <div className="bg-white border border-border-custom rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-navy text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Country</th>
                <th className="px-6 py-4">Convention</th>
                <th className="px-6 py-4">Driving Side</th>
                <th className="px-6 py-4">Max Validity</th>
                <th className="px-6 py-4">NFC Required</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Active</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-xs">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-bg-custom/40 transition-colors">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <span className="text-xl shrink-0">{c.flag}</span>
                    <div>
                      <div className="font-black text-navy">{c.name}</div>
                      <div className="text-[10px] text-muted">{c.continent}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black uppercase bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                      {c.convention}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-navy">
                    {c.drivingSide}
                  </td>
                  <td className="px-6 py-4 font-bold text-navy">
                    {c.maxValidity} Years
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      c.requiresPhysical ? "bg-amber-100 text-amber-700" : "bg-bg-custom text-muted border"
                    }`}>
                      {c.requiresPhysical ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      c.status === "ACCEPTED" ? "bg-green-100 text-green-700" :
                      c.status === "LIMITED" ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleActive(c)}
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all ${
                        c.isActive ? "bg-green-50 text-white" : "bg-bg-custom text-navy border"
                      }`}
                    >
                      {c.isActive ? "Yes" : "No"}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => handleEditClick(c)}
                        className="p-1.5 hover:bg-bg-custom border rounded-lg text-navy transition-all"
                        title="Edit Country"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1.5 hover:bg-red-50 text-red-600 border border-red-100 rounded-lg transition-all"
                        title="Delete Country"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-muted font-bold">
                    No countries mapped yet. Click &quot;Add Country&quot; to begin seeding records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal Overlay */}
      {(editingCountry || isAdding) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-2xl relative my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-border-custom pb-3">
              <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue" />
                {isAdding ? "Add New Country" : `Configure ${name}`}
              </h3>
              <button onClick={() => { setEditingCountry(null); setIsAdding(false); }} className="text-muted hover:text-navy">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-muted mb-1">Country Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Germany"
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-black"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1">Flag (Emoji or Code)</label>
                  <input
                    type="text"
                    required
                    value={flag}
                    onChange={(e) => setFlag(e.target.value)}
                    placeholder="e.g. 🇩🇪"
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue text-center text-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-muted mb-1">Continent</label>
                  <select
                    value={continent}
                    onChange={(e) => setContinent(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  >
                    <option value="Europe">Europe</option>
                    <option value="Asia">Asia</option>
                    <option value="North America">North America</option>
                    <option value="South America">South America</option>
                    <option value="Africa">Africa</option>
                    <option value="Oceania">Oceania</option>
                  </select>
                </div>
                <div>
                  <label className="block text-muted mb-1">Driving side</label>
                  <select
                    value={drivingSide}
                    onChange={(e) => setDrivingSide(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  >
                    <option value="LEFT">LEFT (Left hand side)</option>
                    <option value="RIGHT">RIGHT (Right hand side)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-muted mb-1">Convention Type</label>
                  <select
                    value={convention}
                    onChange={(e) => setConvention(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  >
                    <option value="GENEVA">Geneva (1949)</option>
                    <option value="VIENNA">Vienna (1968)</option>
                    <option value="BOTH">Geneva & Vienna Both</option>
                  </select>
                </div>
                <div>
                  <label className="block text-muted mb-1">Max Permit Validity</label>
                  <select
                    value={maxValidity}
                    onChange={(e) => setMaxValidity(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  >
                    <option value="1">1 Year</option>
                    <option value="2">2 Years</option>
                    <option value="3">3 Years</option>
                  </select>
                </div>
                <div>
                  <label className="block text-muted mb-1">Accept Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  >
                    <option value="ACCEPTED">Accepted / Approved</option>
                    <option value="LIMITED">Limited Recognition</option>
                    <option value="NOT_ACCEPTED">Not Recognized</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-border-custom pt-4">
                <div>
                  <label className="block text-muted mb-1">City Speed Limit (km/h)</label>
                  <input
                    type="number"
                    value={citySpeedLimit}
                    onChange={(e) => setCitySpeedLimit(e.target.value)}
                    placeholder="e.g. 50"
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1">Highway Speed Limit (km/h)</label>
                  <input
                    type="number"
                    value={highwaySpeedLimit}
                    onChange={(e) => setHighwaySpeedLimit(e.target.value)}
                    placeholder="e.g. 130"
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="requiresPhysical"
                  checked={requiresPhysical}
                  onChange={(e) => setRequiresPhysical(e.target.checked)}
                  className="rounded border-border-custom text-blue focus:ring-blue h-4 w-4"
                />
                <label htmlFor="requiresPhysical" className="text-navy cursor-pointer select-none">
                  Requires Physical NFC Smart Kit (Digital-only not valid)
                </label>
              </div>

              <div>
                <label className="block text-muted mb-1">Notes / Exclusions (Internal or public guides)</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special guidelines, speed limits or localized instructions..."
                  className="w-full border border-border-custom bg-bg-custom rounded-xl p-3 outline-none focus:border-blue resize-none font-bold text-navy"
                />
              </div>

              <div className="flex gap-2 justify-end border-t border-border-custom pt-3">
                <button
                  type="button"
                  onClick={() => { setEditingCountry(null); setIsAdding(false); }}
                  className="bg-bg-custom text-navy border border-border-custom font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-border-custom"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue hover:bg-navy text-white font-black text-xs px-6 py-2.5 rounded-xl transition-all shadow-md shadow-blue/10 flex items-center gap-1.5"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Country
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
