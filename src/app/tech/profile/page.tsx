"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

const SUGGESTED_SKILLS = [
  "Network",
  "Hardware",
  "Software",
  "Windows",
  "macOS",
  "Linux",
  "Database",
  "Security",
  "Printer",
  "Email",
  "VPN",
  "Other",
];

export default function TechnicianProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "TECHNICIAN") router.replace("/");
  }, [user, loading, router]);

  const loadProfile = useCallback(() => {
    fetch("/api/users/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const skillsList = Array.isArray(data.user?.skills) ? data.user.skills : [];
        setSkills(skillsList);
        setLoadingProfile(false);
      })
      .catch(() => setLoadingProfile(false));
  }, []);

  useEffect(() => {
    if (user?.role !== "TECHNICIAN") return;
    setLoadingProfile(true);
    loadProfile();
  }, [user?.role, loadProfile]);

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const saveSkills = async () => {
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/users/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skills }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setMessage("Your technician profile & skills have been saved!");
      loadProfile();
      setTimeout(() => setMessage(""), 3500);
    } else {
      setMessage(data.error || "Failed to update profile");
    }
  };

  if (loading || loadingProfile || (user && user.role !== "TECHNICIAN")) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading technician profile...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-2">
      {/* Back button */}
      <Link
        href="/tech"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 mb-6 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Assigned Queue
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Specialties & Technical Skills
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Declare your proficiencies so administrators can match relevant tickets directly to your expertise
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadProfile()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] text-xs font-medium text-slate-300 self-start sm:self-auto cursor-pointer"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Reload
        </button>
      </div>

      <div className="rounded-3xl border border-white/[0.08] bg-[#11131c] p-6 sm:p-8 shadow-2xl shadow-black/20 space-y-7">
        {/* Active Skills Cloud */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
            Active Skillset ({skills.length})
          </label>
          <div className="flex flex-wrap gap-2 min-h-12 p-3.5 rounded-2xl bg-[#161824] border border-white/[0.06] items-center">
            {skills.length === 0 ? (
              <span className="text-xs text-slate-500 italic">No skills selected yet. Choose from suggestions below or enter custom ones.</span>
            ) : (
              skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-medium transition-all group"
                >
                  <span>{s}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(s)}
                    className="w-4 h-4 rounded-full flex items-center justify-center text-indigo-400 hover:text-white hover:bg-rose-500/30 transition-colors"
                    aria-label={`Remove ${s}`}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Custom Skill Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Add Custom Skill or Tool
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill(newSkill);
                  setNewSkill("");
                }
              }}
              placeholder="e.g. Kubernetes, Active Directory, AWS, Cisco..."
              className="flex-1 rounded-xl border border-white/[0.08] bg-[#161824] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/70 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
            <button
              type="button"
              onClick={() => {
                addSkill(newSkill);
                setNewSkill("");
              }}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>

        {/* Quick Add Suggestions */}
        <div>
          <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
            Quick Suggestions
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addSkill(s)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-slate-300 hover:text-white hover:border-indigo-500/30 transition-all cursor-pointer"
              >
                <span className="text-indigo-400 font-bold">+</span> {s}
              </button>
            ))}
          </div>
        </div>

        {/* Message Banner */}
        {message && (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium border ${
              message.includes("saved")
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/25 text-rose-300"
            }`}
          >
            {message}
          </div>
        )}

        {/* Save CTA */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-end">
          <button
            onClick={saveSkills}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 active:scale-[0.98] cursor-pointer"
          >
            {saving ? "Saving Changes..." : "Save My Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
