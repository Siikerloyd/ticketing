const statusColors: Record<string, string> = {
  OPEN: "bg-blue-600",
  ASSIGNED: "bg-violet-600",
  IN_PROGRESS: "bg-amber-600",
  RESOLVED: "bg-emerald-600",
  CLOSED: "bg-slate-600",
};

const priorityColors: Record<string, string> = {
  LOW: "bg-slate-600",
  MEDIUM: "bg-amber-600",
  HIGH: "bg-red-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-medium text-white ${
        statusColors[status] || "bg-slate-600"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-medium text-white ${
        priorityColors[priority] || "bg-slate-600"
      }`}
    >
      {priority}
    </span>
  );
}
