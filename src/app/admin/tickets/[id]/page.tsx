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
        const assignId = t.assignedTo && typeof t.assignedTo === "object"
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
          const assignId = t.assignedTo && typeof t.assignedTo === "object"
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
    const currentAssignId = ticket?.assignedTo && typeof ticket.assignedTo === "object"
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
    if (res.ok) fetchComments(); // refetch so list shows only what current user should see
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center text-slate-400">
        Ticket not found.{" "}
        <Link href="/admin/tickets" className="text-amber-400 hover:underline">
          Back to Tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/admin/tickets"
            className="text-sm text-amber-400 hover:underline mb-2 inline-block"
          >
            ← Back to All Tickets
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
        <button
          onClick={deleteTicket}
          disabled={deleting}
          className="rounded-lg border border-red-600 px-4 py-2 text-red-400 hover:bg-red-900/30 disabled:opacity-50 transition-colors"
        >
          {deleting ? "Deleting..." : "Delete Ticket"}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">
              Admin Actions
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Assign Technician
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white"
                >
                  <option value="">— Unassigned —</option>
                  {technicians.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} — {Array.isArray(t.skills) && t.skills.length > 0
                        ? t.skills.join(", ")
                        : "No skills listed"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white"
                >
                  <option value="OPEN">Open</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <button
                onClick={saveChanges}
                disabled={saving}
                className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-500 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">Description</h2>
            <p className="text-slate-300 whitespace-pre-wrap">
              {ticket.description}
            </p>
            <p className="mt-4 text-sm text-slate-500">
              Created by{" "}
              {typeof ticket.createdBy === "object"
                ? ticket.createdBy.fullName
                : "—"}{" "}
              on {new Date(ticket.createdAt).toLocaleString()}
            </p>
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
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">History</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="rounded bg-slate-800 px-3 py-2 text-sm"
                >
                  <span className="text-amber-400">{log.action}</span>
                  {log.oldValue && (
                    <span className="text-slate-500">
                      {" "}
                      {log.oldValue} → {log.newValue}
                    </span>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    {typeof log.changedBy === "object"
                      ? log.changedBy.fullName
                      : "—"}{" "}
                    • {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">Comments</h2>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map((c) => (
                <div key={c._id} className="rounded bg-slate-800 p-3 text-sm">
                  <p className="text-slate-300">{c.message}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {typeof c.userId === "object" ? c.userId.fullName : "—"}
                    {c.sendTo && (
                      <span className="text-amber-400/80"> → To: {c.sendTo}</span>
                    )}{" "}
                    • {new Date(c.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            <form onSubmit={addComment} className="mt-4">
              <div className="mb-2 flex items-center gap-2">
                <label className="text-sm text-slate-400">Send to:</label>
                <select
                  value={commentSendTo}
                  onChange={(e) => setCommentSendTo(e.target.value)}
                  className="rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-white"
                >
                  <option value="WORKER">Worker</option>
                  <option value="TECHNICIAN">Technician</option>
                </select>
                <span className="text-xs text-slate-500">(only they will see this)</span>
              </div>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                placeholder="Add comment..."
                className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white"
              />
              <button
                type="submit"
                disabled={saving || !newComment.trim()}
                className="mt-2 rounded-lg bg-amber-600 px-4 py-2 text-sm disabled:opacity-50"
              >
                Add Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
