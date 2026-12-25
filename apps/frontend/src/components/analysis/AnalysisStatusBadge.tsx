import type {
  AnalysisStatus,
  SpecialistAgentStatus,
} from "../../types/analysis";

type StatusValue = AnalysisStatus | SpecialistAgentStatus;

const statusLabels: Record<StatusValue, string> = {
  completed: "Completed",
  success: "Successful",
  partially_completed: "Partially completed",
  failed: "Failed",
  not_implemented: "Unavailable",
  unknown: "Unknown",
};

const statusStyles: Record<StatusValue, string> = {
  completed: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  success: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  partially_completed: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  failed: "border-rose-500/25 bg-rose-500/10 text-rose-300",
  not_implemented: "border-border bg-surface-raised text-muted",
  unknown: "border-border bg-surface-raised text-muted",
};

export default function AnalysisStatusBadge({
  status,
}: {
  status: StatusValue;
}) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusStyles[status]}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          status === "completed" || status === "success"
            ? "bg-emerald-400"
            : status === "partially_completed"
              ? "bg-amber-400"
              : status === "failed"
                ? "bg-rose-400"
                : "bg-subtle"
        }`}
      />
      {statusLabels[status]}
    </span>
  );
}
