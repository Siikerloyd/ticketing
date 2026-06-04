"use client";

import { useState, useRef } from "react";

interface Attachment {
  _id: string;
  fileName: string;
  uploadedBy?: { fullName: string };
  createdAt: string;
}

interface AttachmentUploadProps {
  ticketId: string;
  attachments: Attachment[];
  onUpload: (a: Attachment) => void;
  canUpload: boolean;
}

export function AttachmentUpload({
  ticketId,
  attachments,
  onUpload,
  canUpload,
}: AttachmentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`/api/tickets/${ticketId}/attachments`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setUploading(false);
    e.target.value = "";

    if (res.ok) {
      onUpload(data.attachment);
    } else {
      setError(data.error || "Upload failed");
    }
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="mb-4 text-lg font-semibold text-white">Attachments</h2>
      {attachments.length > 0 && (
        <ul className="mb-4 space-y-2">
          {attachments.map((a) => (
            <li key={a._id} className="flex items-center justify-between rounded bg-slate-800 px-3 py-2">
              <a
                href={`/api/attachments/${a._id}/file`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline truncate max-w-[200px]"
                title={a.fileName}
              >
                {a.fileName}
              </a>
              <span className="text-xs text-slate-500 ml-2">
                {typeof a.uploadedBy === "object" ? a.uploadedBy.fullName : "—"}
              </span>
            </li>
          ))}
        </ul>
      )}
      {canUpload && (
        <div>
          <input
            ref={inputRef}
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.gif,.txt,.doc,.docx"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {uploading ? "Uploading..." : "Upload file (PDF, images, docs)"}
          </button>
          {error && (
            <p className="mt-2 text-sm text-red-400">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
