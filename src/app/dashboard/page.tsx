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
  createdAt: string;
}

export default function UserDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role !== "USER") return;
    fetch("/api/tickets")
      .then((r) => r.json())
      .then((data) => {
        if (data.tickets) setTickets(data.tickets);
        setLoadingTickets(false);
      })
      .catch(() => setLoadingTickets(false));
  }, [user?.role]);

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Are you sure you want to delete this ticket? This cannot be undone.")) return;
    setDeletingId(ticketId);
    const res = await fetch(`/api/tickets/${ticketId}`, { method: "DELETE" });
    setDeletingId(null);
    if (res.ok) setTickets((prev) => prev.filter((t) => t._id !== ticketId));
  };

  if (loading || (user && user.role !== "USER")) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading your tickets...</span>
      </div>
    );
  }

  const openCount = tickets.filter((t) => t.status !== "RESOLVED" && t.status !== "CLOSED").length;
  const resolvedCount = tickets.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED").length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            My Support Tickets
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track and manage your submitted technical assistance requests
          </p>
        </div>

        <Link
          href="/tickets/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-200 active:scale-[0.98] w-full sm:w-auto"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>New Ticket</span>
        </Link>
      </div>

      {/* Mini Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[#11131c] border border-white/[0.06]">
          <span className="text-xs font-medium text-slate-400">Total Created</span>
          <p className="text-2xl font-bold text-white mt-1">{tickets.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#11131c] border border-white/[0.06]">
          <span className="text-xs font-medium text-amber-400/90">Awaiting / In Action</span>
          <p className="text-2xl font-bold text-amber-300 mt-1">{openCount}</p>
        </div>
        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-[#11131c] border border-white/[0.06]">
          <span className="text-xs font-medium text-emerald-400/90">Resolved & Closed</span>
          <p className="text-2xl font-bold text-emerald-300 mt-1">{resolvedCount}</p>
        </div>
      </div>

      {/* Main Content Area */}
      {loadingTickets ? (
        <div className="rounded-2xl border border-white/[0.06] bg-[#11131c] p-16 text-center">
          <div className="w-8 h-8 mx-auto mb-3 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          <p className="text-xs text-slate-400">Retrieving tickets from database...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.06] bg-[#11131c] p-12 md:p-16 text-center shadow-xl shadow-black/20">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold text-white">No tickets submitted yet</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            Whenever you run into technical, hardware, or network trouble, submit a ticket and our technicians will resolve it.
          </p>
          <Link
            href="/tickets/new"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-all"
          >
            Create your first ticket
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11131c] shadow-xl shadow-black/20">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#151824] border-b border-white/[0.06] text-xs font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Title & Description</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Created Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {tickets.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-white/[0.02] transition-colors duration-150 group"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/tickets/${t._id}`}
                        className="font-medium text-white group-hover:text-indigo-300 transition-colors block text-base leading-tight mb-1"
                      >
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
                        {t.description}
                      </p>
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
                      {new Date(t.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/tickets/${t._id}`}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 transition-all"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => deleteTicket(t._id)}
                          disabled={deletingId === t._id}
                          className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
                          title="Delete ticket"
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
