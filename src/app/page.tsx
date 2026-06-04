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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold text-amber-400">TicketFlow</h1>
      <p className="text-slate-400">
        Welcome to the support ticketing system.
      </p>
      <Link
        href="/login"
        className="rounded-lg bg-amber-600 px-6 py-2 font-medium text-white hover:bg-amber-500 transition-colors"
      >
        Go to Login
      </Link>
    </div>
  );
}
