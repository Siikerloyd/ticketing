"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";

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

export default function AdminTicketsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "ADMIN") router.replace("/");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    if (search) params.set("search", search);
    fetch(`/api/tickets?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.tickets) setTickets(data.tickets);
        setLoadingTickets(false);
      })
      .catch(() => setLoadingTickets(false));
  }, [user?.role, statusFilter, priorityFilter, search]);

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    setDeletingId(ticketId);
    const res = await fetch(`/api/tickets/${ticketId}`, { method: "DELETE" });
    setDeletingId(null);
    if (res.ok) setTickets((prev) => prev.filter((t) => t._id !== ticketId));
  };

  if (loading || (user && user.role !== "ADMIN")) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">All Tickets</h1>
        <Link
          href="/admin"
          className="text-amber-400 hover:underline"
        >
          ← Dashboard
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Search tickets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 w-64 focus:border-amber-500 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white focus:border-amber-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white focus:border-amber-500 focus:outline-none"
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>

      {loadingTickets ? (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center text-slate-400">
          Loading tickets...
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
                  Created
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                  Actions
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
                  <td className="px-6 py-4 text-slate-400 text-sm">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 flex gap-2">
                    <Link
                      href={`/admin/tickets/${t._id}`}
                      className="text-amber-400 hover:underline text-sm"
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
  );
}
