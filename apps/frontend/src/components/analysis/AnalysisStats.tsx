import { AlertTriangle, CheckCheck, FileSearch, ListChecks } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AnalysisRecord } from "../../types/analysis";

interface AnalysisStatsProps {
  records: AnalysisRecord[];
}

export default function AnalysisStats({ records }: AnalysisStatsProps) {
  const statistics: {
    label: string;
    value: number;
    description: string;
    icon: LucideIcon;
  }[] = [
    {
      label: "Total analyses",
      value: records.length,
      description: "Recorded commit analyses",
      icon: FileSearch,
    },
    {
      label: "Completed analyses",
      value: records.filter(
        (record) => record.analysis_status === "completed",
      ).length,
      description: "Both specialists completed",
      icon: CheckCheck,
    },
    {
      label: "Partially completed",
      value: records.filter(
        (record) => record.analysis_status === "partially_completed",
      ).length,
      description: "Some specialist results unavailable",
      icon: AlertTriangle,
    },
    {
      label: "Total findings",
      value: records.reduce(
        (total, record) => total + record.findings.length,
        0,
      ),
      description: "Consolidated by Agent B01",
      icon: ListChecks,
    },
  ];

  return (
    <section aria-label="Analysis statistics" className="mb-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map(({ label, value, description, icon: Icon }) => (
          <article
            className="rounded-xl border border-border bg-surface p-4 sm:p-5"
            key={label}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium leading-5 text-muted">{label}</p>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
                <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
              {value.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-subtle">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
