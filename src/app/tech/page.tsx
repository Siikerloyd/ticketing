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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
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
    <div>
      <h1 className="mb-8 text-2xl font-bold text-white">My Assigned Tickets</h1>

      {loadingTickets ? (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center text-slate-400">
          Loading tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-12 text-center">
          <p className="text-slate-400">No tickets assigned to you yet.</p>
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
                  Requester
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-slate-300">
                  Category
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
                      href={`/tickets/${t._id}`}
                      className="font-medium text-amber-400 hover:underline"
                    >
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {typeof t.createdBy === "object" ? t.createdBy.fullName : "—"}
                  </td>
                  <td className="px-6 py-4 text-slate-400">{t.category}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-6 py-4">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-sm">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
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

      {activeTickets.length > 0 && (
        <p className="mt-4 text-sm text-slate-400">
          {activeTickets.length} active ticket(s) need your attention
        </p>
      )}
    </div>
  );
}
