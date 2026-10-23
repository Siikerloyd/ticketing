"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "USER") router.replace("/dashboard");
    else if (user.role === "ADMIN") router.replace("/admin");
    else if (user.role === "TECHNICIAN") router.replace("/tech");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          <div className="absolute w-6 h-6 rounded-full bg-indigo-500/10 blur-sm" />
        </div>
        <p className="text-sm font-medium text-slate-400 animate-pulse">
          Authenticating workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center text-center px-4">
      <div className="relative max-w-lg w-full p-8 md:p-12 rounded-3xl bg-[#11131c] border border-white/[0.08] shadow-2xl shadow-black/40 overflow-hidden">
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-indigo-500/20 to-purple-600/0 rounded-full blur-2xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          Support Ops Platform
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-3">
          Welcome to <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-200 bg-clip-text text-transparent">TicketFlow</span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base mb-8 leading-relaxed">
          Streamlined issue tracking, automated assignment dispatch, and unified incident resolutions for your entire team.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all duration-200 active:scale-[0.98]"
          >
            Sign in to Workspace
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-sm font-medium transition-all duration-200"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
