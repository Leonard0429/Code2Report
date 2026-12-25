import type { DashboardStatus } from "../../types/dashboard";

const statusStyles: Record<
  DashboardStatus,
  { label: string; color: string; dot: string }
> = {
  completed: {
    label: "Completed",
    color: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  unknown: {
    label: "Unknown",
    color: "border-border bg-surface-raised text-muted",
    dot: "bg-subtle",
  },
  partially_completed: {
    label: "Partially completed",
    color: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  failed: {
    label: "Failed",
    color: "border-rose-500/25 bg-rose-500/10 text-rose-300",
    dot: "bg-rose-400",
  },
  in_progress: {
    label: "In progress",
    color: "border-sky-500/25 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
  },
  not_started: {
    label: "Not analyzed",
    color: "border-border bg-surface-raised text-muted",
    dot: "bg-subtle",
  },
  generated: {
    label: "Generated",
    color: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  published: {
    label: "Published",
    color: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  draft: {
    label: "Draft",
    color: "border-border bg-surface-raised text-muted",
    dot: "bg-subtle",
  },
  archived: {
    label: "Archived",
    color: "border-border bg-surface-raised text-muted",
    dot: "bg-subtle",
  },
};

interface StatusBadgeProps {
  status: DashboardStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status];

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${style.color}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
