interface StatusConfig {
  label: string;
  dotColor: string;
  badgeStyle: string;
}

const statusConfigMap: Record<string, StatusConfig> = {
  OPEN: {
    label: "Open",
    dotColor: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]",
    badgeStyle: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  },
  ASSIGNED: {
    label: "Assigned",
    dotColor: "bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.6)]",
    badgeStyle: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  },
  IN_PROGRESS: {
    label: "In Progress",
    dotColor: "bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.6)]",
    badgeStyle: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },
  RESOLVED: {
    label: "Resolved",
    dotColor: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]",
    badgeStyle: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  },
  CLOSED: {
    label: "Closed",
    dotColor: "bg-slate-400",
    badgeStyle: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  },
};

const priorityConfigMap: Record<string, { label: string; style: string; icon: string }> = {
  LOW: {
    label: "Low",
    style: "bg-slate-800/80 text-slate-300 border-slate-700/60",
    icon: "↓",
  },
  MEDIUM: {
    label: "Medium",
    style: "bg-amber-500/10 text-amber-300 border-amber-500/25",
    icon: "→",
  },
  HIGH: {
    label: "High",
    style: "bg-rose-500/10 text-rose-300 border-rose-500/25 font-semibold",
    icon: "↑",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfigMap[status] || {
    label: status.replace("_", " "),
    dotColor: "bg-slate-400",
    badgeStyle: "bg-slate-800 text-slate-400 border-slate-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-all ${config.badgeStyle}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const config = priorityConfigMap[priority] || {
    label: priority,
    style: "bg-slate-800 text-slate-300 border-slate-700",
    icon: "•",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.style}`}
    >
      <span className="opacity-70 text-[11px] leading-none">{config.icon}</span>
      {config.label}
    </span>
  );
}
