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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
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

  const cards = stats
    ? [
        { label: "Open", value: stats.open },
        { label: "Assigned", value: stats.assigned },
        { label: "In Progress", value: stats.inProgress },
        { label: "Resolved", value: stats.resolved },
        { label: "Closed", value: stats.closed },
      ]
    : [];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>

      {/* Stats */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-300">Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {cards.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-slate-700 bg-slate-900 p-6"
            >
              <p className="text-sm text-slate-400">{c.label}</p>
              <p className="mt-2 text-3xl font-bold text-white">{c.value}</p>
            </div>
          ))}
          {stats && (
            <div className="rounded-xl border border-amber-600/50 bg-slate-900 p-6">
              <p className="text-sm text-slate-400">Total</p>
              <p className="mt-2 text-3xl font-bold text-amber-400">{stats.total}</p>
            </div>
          )}
        </div>
      </div>

      {/* All Tickets - Assign, Change Status, View History */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-300">
            All Tickets — Assign Technician, Change Status, View History
          </h2>
          <Link
            href="/admin/tickets"
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Filter & Search →
          </Link>
        </div>

        {loadingTickets ? (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center text-slate-400">
            Loading tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-12 text-center text-slate-400">
            No tickets yet. Ask users to create tickets.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-700">
            <table className="w-full">
              <thead className="bg-slate-800">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Created By
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Assigned To
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Priority
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/tickets/${t._id}`}
                        className="font-medium text-amber-400 hover:underline"
                      >
                        {t.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {typeof t.createdBy === "object" ? t.createdBy.fullName : "—"}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {t.assignedTo && typeof t.assignedTo === "object"
                        ? t.assignedTo.fullName
                        : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-6 py-4">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-6 py-4 flex gap-2">
                      <Link
                        href={`/admin/tickets/${t._id}`}
                        className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition-colors"
                      >
                        Manage
                      </Link>
                      <button
                        onClick={() => deleteTicket(t._id)}
                        disabled={deletingId === t._id}
                        className="text-red-400 hover:text-red-300 text-sm disabled:opacity-50"
                      >
                        {deletingId === t._id ? "..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
