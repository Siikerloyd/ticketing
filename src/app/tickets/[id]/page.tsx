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
  assignedTo?: { fullName: string; email: string };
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
  userId: { fullName: string; email: string; role: string };
  createdAt: string;
}

export default function TicketDetailsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [commentSendTo, setCommentSendTo] = useState<string>("");
  const [solutionText, setSolutionText] = useState("");
  const [loadingTicket, setLoadingTicket] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showSolutionForm, setShowSolutionForm] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || !id) return;
    Promise.all([
      fetch(`/api/tickets/${id}`).then((r) => r.json()),
      fetch(`/api/tickets/${id}/comments`).then((r) => r.json()),
      fetch(`/api/tickets/${id}/attachments`).then((r) => r.json()),
    ]).then(([tData, cData, aData]) => {
      if (tData.ticket) setTicket(tData.ticket);
      if (cData.comments) setComments(cData.comments);
      if (aData.attachments) setAttachments(aData.attachments);
      setLoadingTicket(false);
    });
  }, [user, id]);

  const refreshTicket = () => {
    fetch(`/api/tickets/${id}`)
      .then((r) => r.json())
      .then((data) => data.ticket && setTicket(data.ticket));
  };

  const fetchComments = () => {
    fetch(`/api/tickets/${id}/comments`)
      .then((r) => r.json())
      .then((data) => data.comments && setComments(data.comments));
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    const res = await fetch(`/api/tickets/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: newComment.trim(), sendTo: effectiveSendTo }),
    });
    setSubmitting(false);
    setNewComment("");
    if (res.ok) fetchComments();
  };

  const commentSendToOptions =
    user?.role === "USER"
      ? [
          { value: "TECHNICIAN", label: "Technician" },
          { value: "ADMIN", label: "Admin" },
        ]
      : user?.role === "TECHNICIAN"
        ? [
            { value: "WORKER", label: "Worker" },
            { value: "ADMIN", label: "Admin" },
          ]
        : [];

  const effectiveSendTo = commentSendTo || commentSendToOptions[0]?.value || "";

  const closeTicket = async () => {
    if (!confirm("Are you sure you want to close this ticket?")) return;
    setClosing(true);
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CLOSED" }),
    });
    setClosing(false);
    if (res.ok) refreshTicket();
  };

  const deleteTicket = async () => {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    setDeleting(true);
    const res = await fetch(`/api/tickets/${id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      router.push(user?.role === "TECHNICIAN" ? "/tech" : "/dashboard");
    }
  };

  if (loading || loadingTicket) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading ticket details...</span>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="rounded-3xl border border-white/[0.08] bg-[#11131c] p-12 text-center max-w-md mx-auto my-12 shadow-2xl">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-white">Ticket Not Found</h2>
        <p className="text-xs text-slate-400 mt-1 mb-6">This ticket may have been permanently removed.</p>
        <Link
          href="/dashboard"
          className="inline-flex px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const canClose = user?.role === "USER" && ticket.status !== "CLOSED";
  const isTechnician = user?.role === "TECHNICIAN";
  const canUpdateStatus =
    isTechnician &&
    ticket.status !== "CLOSED" &&
    (ticket.status === "ASSIGNED" || ticket.status === "IN_PROGRESS");

  const updateStatus = async (newStatus: string, solution?: string) => {
    const body: { status: string; solution?: string } = { status: newStatus };
    if (newStatus === "RESOLVED" && solution?.trim()) body.solution = solution.trim();

    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      setTicket(data.ticket);
      setShowSolutionForm(false);
      setSolutionText("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top navigation & action header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <Link
            href={user?.role === "TECHNICIAN" ? "/tech" : "/dashboard"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 mb-2 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to {user?.role === "TECHNICIAN" ? "Assignments" : "My Tickets"}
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

        {/* Action button cluster */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {canClose && (
            <button
              onClick={closeTicket}
              disabled={closing}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {closing ? "Closing..." : "Close Ticket"}
            </button>
          )}

          {canUpdateStatus && (
            <>
              {ticket.status === "ASSIGNED" && (
                <button
                  onClick={() => updateStatus("IN_PROGRESS")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                  Start Progress
                </button>
              )}

              {ticket.status === "IN_PROGRESS" && !showSolutionForm && (
                <button
                  onClick={() => setShowSolutionForm(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Resolve Ticket
                </button>
              )}
            </>
          )}

          <button
            onClick={deleteTicket}
            disabled={deleting}
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/[0.06] hover:border-rose-500/20 transition-all cursor-pointer disabled:opacity-50"
            title="Delete this ticket permanently"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Solution Input Modal / Inline Card for Technician */}
      {showSolutionForm && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Mark Ticket as Resolved
            </h3>
            <button
              onClick={() => {
                setShowSolutionForm(false);
                setSolutionText("");
              }}
              className="text-slate-400 hover:text-white text-xs"
            >
              Cancel
            </button>
          </div>
          <p className="text-xs text-slate-300">
            Write a clear solution description or diagnostic summary for the requester.
          </p>
          <textarea
            value={solutionText}
            onChange={(e) => setSolutionText(e.target.value)}
            placeholder="Document root cause and resolution steps..."
            rows={4}
            className="w-full rounded-xl border border-white/[0.1] bg-[#11131c] p-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateStatus("RESOLVED", solutionText)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              Submit Report & Resolve
            </button>
            <button
              onClick={() => updateStatus("RESOLVED")}
              className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200 border border-white/[0.08] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              Resolve without note
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Ticket Details + Attachments & Discussion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column (2 spans): Description & Solution */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Description Card */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#11131c] p-6 shadow-xl shadow-black/20">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Issue Description
            </h2>
            <div className="text-sm md:text-base text-slate-200 leading-relaxed whitespace-pre-wrap font-normal">
              {ticket.description}
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Requested by:</span>
                <span className="font-medium text-slate-300">
                  {typeof ticket.createdBy === "object" ? ticket.createdBy.fullName : "—"}
                </span>
                <span className="text-slate-600">
                  ({typeof ticket.createdBy === "object" ? ticket.createdBy.email : ""})
                </span>
              </div>
              <span className="text-slate-500">
                Opened {new Date(ticket.createdAt).toLocaleString()}
              </span>
            </div>

            {ticket.assignedTo && (
              <div className="mt-3 text-xs text-indigo-300/80 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-2 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span>
                  Assigned technician: <strong className="text-white font-semibold">{typeof ticket.assignedTo === "object" ? ticket.assignedTo.fullName : "—"}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Solution Banner */}
          {ticket.solution && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-2 text-emerald-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <h3 className="text-sm font-bold tracking-tight uppercase">Resolution Report</h3>
              </div>
              <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                {ticket.solution}
              </p>
              {ticket.resolvedAt && (
                <p className="mt-3 text-[11px] text-emerald-400/70">
                  Completed on {new Date(ticket.resolvedAt).toLocaleString()}
                </p>
              )}
            </div>
          )}

          {/* Attachments Section */}
          <AttachmentUpload
            ticketId={id}
            attachments={attachments}
            onUpload={(a) => setAttachments((prev) => [a, ...prev])}
            canUpload={true}
          />
        </div>

        {/* Right column: Comments Thread */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/[0.07] bg-[#11131c] p-6 shadow-xl shadow-black/20 flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">Discussion</h2>
                  <p className="text-[11px] text-slate-500">Live ticket updates & replies</p>
                </div>
              </div>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-400">
                {comments.length}
              </span>
            </div>

            {/* Comment list */}
            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1 flex-1 mb-5">
              {comments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No comments yet. Start the conversation below.
                </div>
              ) : (
                comments.map((c) => {
                  const authorRole = typeof c.userId === "object" ? c.userId.role : "";
                  const authorName = typeof c.userId === "object" ? c.userId.fullName : "Unknown";

                  return (
                    <div
                      key={c._id}
                      className="p-3.5 rounded-xl border border-white/[0.06] bg-[#161824] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-200">
                            {authorName}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/[0.05] text-slate-400 border border-white/[0.06]">
                            {authorRole}
                          </span>
                          {c.sendTo && (
                            <span className="text-[10px] text-indigo-400 font-medium">
                              → {c.sendTo}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {c.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* New comment form */}
            <form onSubmit={addComment} className="pt-4 border-t border-white/[0.06] space-y-3">
              {commentSendToOptions.length > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <label className="text-slate-400 font-medium">Target audience:</label>
                  <select
                    value={effectiveSendTo}
                    onChange={(e) => setCommentSendTo(e.target.value)}
                    className="rounded-lg border border-white/[0.08] bg-[#161824] px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {commentSendToOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#161824]">
                        {opt.label} only
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                placeholder="Write a comment or status update..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#161824] p-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/70 focus:bg-[#1a1d2d] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
              />

              <button
                type="submit"
                disabled={submitting || !newComment.trim()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all disabled:opacity-40 cursor-pointer"
              >
                {submitting ? "Sending..." : "Post Comment"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
