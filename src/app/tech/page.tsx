"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  createdBy: { fullName: string };
  createdAt: string;
}

export default function TechnicianDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "TECHNICIAN") router.replace("/");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role !== "TECHNICIAN") return;
    fetch("/api/tickets")
      .then((r) => r.json())
      .then((data) => {
        if (data.tickets) setTickets(data.tickets);
        setLoadingTickets(false);
      })
      .catch(() => setLoadingTickets(false));
  }, [user?.role]);

  if (loading || (user && user.role !== "TECHNICIAN")) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading technician dispatch queue...</span>
      </div>
    );
  }

  const activeTickets = tickets.filter(
    (t) => t.status !== "RESOLVED" && t.status !== "CLOSED"
  );

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    setDeletingId(ticketId);
    const res = await fetch(`/api/tickets/${ticketId}`, { method: "DELETE" });
    setDeletingId(null);
    if (res.ok) setTickets((prev) => prev.filter((t) => t._id !== ticketId));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/[0.06]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Field Dispatch
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Assigned Queue
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Active tickets assigned to you for diagnosis and resolution
          </p>
        </div>

        <Link
          href="/tech/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-slate-200 text-xs font-semibold transition-all self-start sm:self-auto"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Update My Skills & Specialties</span>
        </Link>
      </div>

      {/* Active Work Alert Banner */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#141624] to-[#11131c] border border-indigo-500/20 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Active Tasks Requiring Action</h3>
            <p className="text-xs text-slate-400">
              {activeTickets.length} unresolved {activeTickets.length === 1 ? "incident" : "incidents"} in your current workbench
            </p>
          </div>
        </div>
        <span className="text-2xl font-black text-indigo-300 px-4 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          {activeTickets.length}
        </span>
      </div>

      {/* Assigned Tickets Table */}
      {loadingTickets ? (
        <div className="rounded-2xl border border-white/[0.06] bg-[#11131c] p-16 text-center">
          <div className="w-8 h-8 mx-auto mb-3 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          <p className="text-xs text-slate-400">Fetching assigned work items...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.06] bg-[#11131c] p-12 text-center text-slate-400 shadow-xl">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-white">Queue is clear!</h3>
          <p className="text-xs text-slate-500 mt-1">No pending tickets are assigned to you at the moment.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11131c] shadow-xl shadow-black/20">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#151824] border-b border-white/[0.06] text-xs font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Title & Description</th>
                  <th className="px-6 py-4">Requester</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Assigned Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {tickets.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-white/[0.02] transition-colors duration-150 group"
                  >
                    <td className="px-6 py-4 max-w-sm">
                      <Link
                        href={`/tickets/${t._id}`}
                        className="font-medium text-white group-hover:text-indigo-300 transition-colors block text-base leading-tight mb-1"
                      >
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {t.description}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-300">
                      {typeof t.createdBy === "object" ? t.createdBy.fullName : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/tickets/${t._id}`}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                        >
                          Work Ticket
                        </Link>
                        <button
                          onClick={() => deleteTicket(t._id)}
                          disabled={deletingId === t._id}
                          className="px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
                        >
                          {deletingId === t._id ? "..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
