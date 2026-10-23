"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";

interface Stats {
  open: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  closed: number;
  total: number;
}

interface Ticket {
  _id: string;
  title: string;
  status: string;
  priority: string;
  category: string;
  createdBy: { fullName: string };
  assignedTo?: { fullName: string };
  createdAt: string;
}

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "ADMIN") router.replace("/");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    Promise.all([
      fetch("/api/tickets/stats").then((r) => r.json()),
      fetch("/api/tickets").then((r) => r.json()),
    ]).then(([statsData, ticketsData]) => {
      if (statsData.stats) setStats(statsData.stats);
      if (ticketsData.tickets) setTickets(ticketsData.tickets);
      setLoadingTickets(false);
    });
  }, [user?.role]);

  if (loading || (user && user.role !== "ADMIN")) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading administrator control center...</span>
      </div>
    );
  }

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    setDeletingId(ticketId);
    const res = await fetch(`/api/tickets/${ticketId}`, { method: "DELETE" });
    setDeletingId(null);
    if (res.ok) setTickets((prev) => prev.filter((t) => t._id !== ticketId));
  };

  const statCards = [
    { label: "Open", value: stats?.open ?? 0, color: "text-sky-400", border: "border-sky-500/20", bg: "bg-sky-500/5" },
    { label: "Assigned", value: stats?.assigned ?? 0, color: "text-indigo-400", border: "border-indigo-500/20", bg: "bg-indigo-500/5" },
    { label: "In Progress", value: stats?.inProgress ?? 0, color: "text-amber-400", border: "border-amber-500/20", bg: "bg-amber-500/5" },
    { label: "Resolved", value: stats?.resolved ?? 0, color: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-emerald-500/5" },
    { label: "Closed", value: stats?.closed ?? 0, color: "text-slate-400", border: "border-slate-500/20", bg: "bg-slate-500/5" },
    { label: "All Tickets", value: stats?.total ?? 0, color: "text-purple-300 font-extrabold", border: "border-purple-500/30", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/[0.06]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            Operations HQ
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Global ticket volume, team velocity, and incident management
          </p>
        </div>

        <Link
          href="/admin/tickets"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] text-slate-200 text-sm font-medium transition-colors"
        >
          <span>Advanced Search & Filters</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Ticket Lifecycle Metrics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {statCards.map((c) => (
            <div
              key={c.label}
              className={`p-5 rounded-2xl border ${c.border} ${c.bg} transition-all duration-200 hover:-translate-y-0.5`}
            >
              <span className="text-xs font-medium text-slate-400 block">{c.label}</span>
              <p className={`text-3xl font-bold mt-2 ${c.color}`}>
                {c.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white tracking-tight">
              Tickets Queue & Assignments
            </h2>
            <p className="text-xs text-slate-500">
              Assign technicians, escalate priority, and monitor progress
            </p>
          </div>
          <Link
            href="/admin/tickets"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View all ({tickets.length}) →
          </Link>
        </div>

        {loadingTickets ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#11131c] p-16 text-center">
            <div className="w-8 h-8 mx-auto mb-3 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <p className="text-xs text-slate-400">Loading system tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#11131c] p-12 text-center text-slate-400 text-sm">
            No tickets exist yet in the system.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11131c] shadow-xl shadow-black/20">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#151824] border-b border-white/[0.06] text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Requester</th>
                    <th className="px-6 py-4">Assigned Tech</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Priority</th>
                    <th className="px-6 py-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {tickets.map((t) => (
                    <tr
                      key={t._id}
                      className="hover:bg-white/[0.02] transition-colors duration-150 group"
                    >
                      <td className="px-6 py-4 font-medium text-white max-w-xs truncate">
                        <Link
                          href={`/admin/tickets/${t._id}`}
                          className="hover:text-indigo-300 transition-colors"
                        >
                          {t.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300">
                        {typeof t.createdBy === "object" ? t.createdBy.fullName : "—"}
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {t.assignedTo && typeof t.assignedTo === "object" ? (
                          <span className="font-medium text-indigo-300">
                            {t.assignedTo.fullName}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-6 py-4">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/tickets/${t._id}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                          >
                            Manage
                          </Link>
                          <button
                            onClick={() => deleteTicket(t._id)}
                            disabled={deletingId === t._id}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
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
    </div>
  );
}
