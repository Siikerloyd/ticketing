"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { AttachmentUpload } from "@/components/AttachmentUpload";

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  solution?: string;
  resolvedAt?: string;
  createdBy: { fullName: string; email: string };
  assignedTo?: { _id: string; fullName: string; email: string };
  assignedBy?: { fullName: string };
  createdAt: string;
}

interface Attachment {
  _id: string;
  fileName: string;
  uploadedBy?: { fullName: string };
  createdAt: string;
}

interface Comment {
  _id: string;
  message: string;
  sendTo?: string;
  userId: { fullName: string; role: string };
  createdAt: string;
}

interface Technician {
  id: string;
  fullName: string;
  email: string;
  skills: string[];
}

interface Log {
  _id: string;
  action: string;
  oldValue: string;
  newValue: string;
  changedBy: { fullName: string };
  createdAt: string;
}

export default function AdminTicketDetailsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [newComment, setNewComment] = useState("");
  const [commentSendTo, setCommentSendTo] = useState<string>("WORKER");
  const [assignedTo, setAssignedTo] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "ADMIN") router.replace("/");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || user.role !== "ADMIN" || !id) return;
    Promise.all([
      fetch(`/api/tickets/${id}`).then((r) => r.json()),
      fetch(`/api/tickets/${id}/comments`).then((r) => r.json()),
      fetch(`/api/tickets/${id}/attachments`).then((r) => r.json()),
      fetch(`/api/tickets/${id}/logs`).then((r) => r.json()),
      fetch("/api/users/technicians", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([tData, cData, aData, lData, techData]) => {
      if (tData.ticket) {
        setTicket(tData.ticket);
        const t = tData.ticket;
        const assignId =
          t.assignedTo && typeof t.assignedTo === "object"
            ? String(t.assignedTo._id ?? "")
            : "";
        setAssignedTo(assignId);
        setStatus(t.status);
        setPriority(t.priority);
      }
      if (cData.comments) setComments(cData.comments);
      if (aData.attachments) setAttachments(aData.attachments);
      if (lData.logs) setLogs(lData.logs);
      if (techData.technicians) setTechnicians(techData.technicians);
      setLoadingPage(false);
    });
  }, [user, id]);

  const refreshTicket = () => {
    fetch(`/api/tickets/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ticket) {
          setTicket(data.ticket);
          const t = data.ticket;
          const assignId =
            t.assignedTo && typeof t.assignedTo === "object"
              ? String(t.assignedTo._id ?? "")
              : "";
          setAssignedTo(assignId);
          setStatus(t.status);
          setPriority(t.priority);
        }
      });
  };

  const saveChanges = async () => {
    setSaving(true);
    const body: Record<string, string> = {};
    const currentAssignId =
      ticket?.assignedTo && typeof ticket.assignedTo === "object"
        ? String(ticket.assignedTo._id ?? "")
        : "";
    if (assignedTo !== currentAssignId) {
      body.assignedTo = assignedTo;
    }
    if (status !== ticket?.status) body.status = status;
    if (priority !== ticket?.priority) body.priority = priority;

    if (Object.keys(body).length > 0) {
      await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      refreshTicket();
    }
    setSaving(false);
  };

  const fetchComments = () => {
    fetch(`/api/tickets/${id}/comments`)
      .then((r) => r.json())
      .then((data) => data.comments && setComments(data.comments));
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSaving(true);
    const res = await fetch(`/api/tickets/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: newComment.trim(), sendTo: commentSendTo }),
    });
    setSaving(false);
    setNewComment("");
    if (res.ok) fetchComments();
  };

  const deleteTicket = async () => {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/tickets/${id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) router.push("/admin/tickets");
  };

  if (loading || loadingPage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading administrative controls...</span>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-[#11131c] p-12 text-center max-w-md mx-auto my-12 shadow-2xl">
        <h2 className="text-lg font-bold text-white">Ticket Not Found</h2>
        <Link href="/admin/tickets" className="mt-4 inline-flex text-xs text-indigo-400 hover:underline">
          Return to All Tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <Link
            href="/admin/tickets"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 mb-2 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to All Tickets
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              {ticket.title}
            </h1>
            <div className="flex items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-slate-400">
                {ticket.category}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={deleteTicket}
          disabled={deleting}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-600 border border-rose-500/25 transition-all self-start lg:self-auto cursor-pointer disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete Ticket"}
        </button>
      </div>

      {/* Grid Layout: Control Console & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side (7 columns): Admin Actions & Content */}
        <div className="lg:col-span-7 space-y-6">
          {/* Admin Management Card */}
          <div className="rounded-2xl border border-indigo-500/30 bg-[#141624] p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-white/[0.07]">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9"/>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                </svg>
              </div>
              <div>
                <h2 className="text-base font-bold text-white tracking-tight">Admin Dispatch Controls</h2>
                <p className="text-xs text-indigo-300/70">Modify status, priority, and technician assignment</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Assigned Technician
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1a1d2e] px-4 py-2.5 text-sm text-white focus:border-indigo-500/80 focus:outline-none"
                >
                  <option value="">— Unassigned —</option>
                  {technicians.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({Array.isArray(t.skills) && t.skills.length > 0 ? t.skills.join(", ") : "General"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Ticket Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1a1d2e] px-4 py-2.5 text-sm text-white focus:border-indigo-500/80 focus:outline-none"
                  >
                    <option value="OPEN">Open</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1a1d2e] px-4 py-2.5 text-sm text-white focus:border-indigo-500/80 focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <button
                onClick={saveChanges}
                disabled={saving}
                className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "Apply & Update Ticket"}
              </button>
            </div>
          </div>

          {/* Issue Details Card */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#11131c] p-6 shadow-xl shadow-black/20">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Ticket Description
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>

            <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
              <span>
                Reported by: <strong className="text-slate-200">{typeof ticket.createdBy === "object" ? ticket.createdBy.fullName : "—"}</strong>
              </span>
              <span className="text-slate-500">
                {new Date(ticket.createdAt).toLocaleString()}
              </span>
            </div>

            {ticket.solution && (
              <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1.5">
                  Resolution / Report
                </h3>
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {ticket.solution}
                </p>
                {ticket.resolvedAt && (
                  <p className="mt-2 text-[10px] text-emerald-400/60">
                    Resolved at {new Date(ticket.resolvedAt).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>

          <AttachmentUpload
            ticketId={id}
            attachments={attachments}
            onUpload={(a) => setAttachments((prev) => [a, ...prev])}
            canUpload={true}
          />
        </div>

        {/* Right Side (5 columns): Logs & Comments */}
        <div className="lg:col-span-5 space-y-6">
          {/* Audit History Log */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#11131c] p-6 shadow-xl shadow-black/20">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-400">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <h2 className="text-sm font-bold text-white tracking-tight">Audit Trail & History</h2>
              <span className="ml-auto text-xs text-slate-500">{logs.length} events</span>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No status or assignment updates recorded yet.</p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log._id}
                    className="p-3 rounded-xl bg-[#161824] border border-white/[0.05] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-indigo-300">{log.action}</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    {log.oldValue && (
                      <p className="text-[11px] text-slate-400">
                        <span className="line-through text-slate-600">{log.oldValue}</span> →{" "}
                        <span className="text-emerald-400 font-medium">{log.newValue}</span>
                      </p>
                    )}
                    <p className="text-[10px] text-slate-500">
                      by {typeof log.changedBy === "object" ? log.changedBy.fullName : "System"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Admin Discussion & Dispatch Comments */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#11131c] p-6 shadow-xl shadow-black/20">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-400">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <h2 className="text-sm font-bold text-white tracking-tight">Internal Dispatch Notes</h2>
              <span className="ml-auto text-xs text-slate-500">{comments.length} notes</span>
            </div>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1 mb-4">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No notes or comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="p-3 rounded-xl bg-[#161824] border border-white/[0.05] text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">
                        {typeof c.userId === "object" ? c.userId.fullName : "—"}
                      </span>
                      {c.sendTo && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300">
                          Target: {c.sendTo}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{c.message}</p>
                    <p className="text-[10px] text-slate-500 pt-1">
                      {new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Note Input */}
            <form onSubmit={addComment} className="pt-3 border-t border-white/[0.06] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label className="text-slate-400 font-medium">Send notification to:</label>
                <select
                  value={commentSendTo}
                  onChange={(e) => setCommentSendTo(e.target.value)}
                  className="rounded-lg border border-white/[0.08] bg-[#161824] px-2.5 py-1 text-xs text-white focus:outline-none"
                >
                  <option value="WORKER">Worker (Requester)</option>
                  <option value="TECHNICIAN">Technician</option>
                </select>
              </div>

              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                placeholder="Leave an administrative directive..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#161824] p-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/70 focus:outline-none resize-none"
              />

              <button
                type="submit"
                disabled={saving || !newComment.trim()}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold transition-all disabled:opacity-40 cursor-pointer"
              >
                Post Directive Note
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
