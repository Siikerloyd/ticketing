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
      setMessage("Profile updated!");
      loadProfile();
      setTimeout(() => setMessage(""), 3000);
    } else {
      setMessage(data.error || "Failed to update");
    }
  };

  if (loading || loadingProfile || (user && user.role !== "TECHNICIAN")) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/tech" className="text-sm text-amber-400 hover:underline mb-4 inline-block">
        ← Back to Assignments
      </Link>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Profile & Skills</h1>
          <p className="text-slate-400 mt-1">
            Add your skills so admins can assign you tickets that match your expertise.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadProfile()}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-800"
        >
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Your skills
          </label>
          <div className="flex flex-wrap gap-2 mb-4">
            {skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-600/20 text-amber-400 text-sm"
              >
                {s}
                <button
                  type="button"
                  onClick={() => removeSkill(s)}
                  className="hover:text-red-400 ml-1"
                  aria-label={`Remove ${s}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill(newSkill), setNewSkill(""))}
              placeholder="Add a skill..."
              className="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                addSkill(newSkill);
                setNewSkill("");
              }}
              className="rounded-lg bg-amber-600 px-4 py-2 text-white hover:bg-amber-500"
            >
              Add
            </button>
          </div>
        </div>

        <div>
          <p className="text-sm text-slate-500 mb-2">Quick add:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addSkill(s)}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <p className={`text-sm ${message.includes("updated") ? "text-emerald-400" : "text-red-400"}`}>
            {message}
          </p>
        )}

        <button
          onClick={saveSkills}
          disabled={saving}
          className="rounded-lg bg-amber-600 px-6 py-2 font-medium text-white hover:bg-amber-500 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Skills"}
        </button>
      </div>
    </div>
  );
}
