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
    if (res.ok) fetchComments(); // refetch so list shows only what current user should see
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
    if (!confirm("Close this ticket?")) return;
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center text-slate-400">
        Ticket not found. <Link href="/dashboard" className="text-amber-400 hover:underline">Back to Dashboard</Link>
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
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <Link
            href={user?.role === "TECHNICIAN" ? "/tech" : "/dashboard"}
            className="text-sm text-amber-400 hover:underline mb-2 inline-block"
          >
            ← Back to {user?.role === "TECHNICIAN" ? "Assignments" : "My Tickets"}
          </Link>
          <h1 className="text-2xl font-bold text-white">{ticket.title}</h1>
          <div className="mt-2 flex gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
            <span className="px-2.5 py-1 rounded-full text-xs bg-slate-700 text-slate-300">
              {ticket.category}
            </span>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {canClose && (
            <button
              onClick={closeTicket}
              disabled={closing}
              className="rounded-lg border border-red-600 px-4 py-2 text-red-400 hover:bg-red-900/30 disabled:opacity-50 transition-colors"
            >
              {closing ? "Closing..." : "Close Ticket"}
            </button>
          )}
          <button
            onClick={deleteTicket}
            disabled={deleting}
            className="rounded-lg border border-slate-600 px-4 py-2 text-slate-400 hover:bg-red-900/30 hover:text-red-400 disabled:opacity-50 transition-colors"
          >
            {deleting ? "Deleting..." : "Delete Ticket"}
          </button>
          {canUpdateStatus && (
            <>
              {ticket.status === "ASSIGNED" && (
                <button
                  onClick={() => updateStatus("IN_PROGRESS")}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-white hover:bg-amber-500 transition-colors"
                >
                  Start Progress
                </button>
              )}
              {ticket.status === "IN_PROGRESS" && (
                <>
                  {!showSolutionForm ? (
                    <button
                      onClick={() => setShowSolutionForm(true)}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500 transition-colors"
                    >
                      Mark Resolved
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <textarea
                        value={solutionText}
                        onChange={(e) => setSolutionText(e.target.value)}
                        placeholder="Add solution / report (optional)..."
                        rows={3}
                        className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white w-80"
                      />
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => updateStatus("RESOLVED", solutionText)}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500 transition-colors"
                        >
                          Submit & Resolve
                        </button>
                        <button
                          onClick={() => updateStatus("RESOLVED")}
                          className="rounded-lg border border-slate-600 px-4 py-2 text-slate-400 hover:bg-slate-800"
                        >
                          Resolve without solution
                        </button>
                        <button
                          onClick={() => {
                            setShowSolutionForm(false);
                            setSolutionText("");
                          }}
                          className="rounded-lg border border-slate-600 px-4 py-2 text-slate-400 hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
        <p className="text-slate-300 whitespace-pre-wrap">{ticket.description}</p>
        <p className="mt-4 text-sm text-slate-500">
          Created by {typeof ticket.createdBy === "object" ? ticket.createdBy.fullName : "—"} on{" "}
          {new Date(ticket.createdAt).toLocaleString()}
        </p>
        {ticket.assignedTo && (
          <p className="mt-1 text-sm text-slate-500">
            Assigned to {typeof ticket.assignedTo === "object" ? ticket.assignedTo.fullName : "—"}
          </p>
        )}
        {ticket.solution && (
          <div className="mt-6 rounded-lg border border-emerald-700 bg-emerald-900/20 p-4">
            <h3 className="text-sm font-semibold text-emerald-400 mb-2">Solution / Report</h3>
            <p className="text-slate-300 whitespace-pre-wrap">{ticket.solution}</p>
            {ticket.resolvedAt && (
              <p className="mt-2 text-xs text-slate-500">
                Resolved on {new Date(ticket.resolvedAt).toLocaleString()}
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

      <div>
        <h2 className="mb-4 text-lg font-semibold text-white">Comments</h2>
        <div className="space-y-4">
          {comments.map((c) => (
            <div
              key={c._id}
              className="rounded-lg border border-slate-700 bg-slate-800/50 p-4"
            >
              <p className="text-slate-300 whitespace-pre-wrap">{c.message}</p>
              <p className="mt-2 text-xs text-slate-500">
                {typeof c.userId === "object" ? c.userId.fullName : "—"} ({typeof c.userId === "object" ? c.userId.role : "—"})
                {c.sendTo && (
                  <span className="text-amber-400/80"> → To: {c.sendTo}</span>
                )}{" "}
                • {new Date(c.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={addComment} className="mt-4">
          {commentSendToOptions.length > 0 && (
            <div className="mb-2 flex items-center gap-2">
              <label className="text-sm text-slate-400">Send to:</label>
              <select
                value={effectiveSendTo}
                onChange={(e) => setCommentSendTo(e.target.value)}
                className="rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-white"
              >
                {commentSendToOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-500">(only they will see this)</span>
            </div>
          )}
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            placeholder="Add a comment..."
            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="mt-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Sending..." : "Add Comment"}
          </button>
        </form>
      </div>
    </div>
  );
}
