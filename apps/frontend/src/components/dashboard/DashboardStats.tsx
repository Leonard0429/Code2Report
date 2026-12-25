import {
  BookOpenText,
  FileCode2,
  FileText,
  GitBranch,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DashboardStatistics } from "../../types/dashboard";

interface DashboardStatsProps {
  statistics: DashboardStatistics;
}

const statisticCards: {
  key: keyof DashboardStatistics;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    key: "totalRepositories",
    label: "Total repositories",
    description: "Persisted repositories",
    icon: GitBranch,
  },
  {
    key: "totalAnalyses",
    label: "Total analyses",
    description: "Persisted B01 analyses",
    icon: FileCode2,
  },
  {
    key: "totalReports",
    label: "Total reports",
    description: "Persisted technical reports",
    icon: FileText,
  },
  {
    key: "totalDocuments",
    label: "Total documents",
    description: "Persisted documentation records",
    icon: BookOpenText,
  },
];

export default function DashboardStats({ statistics }: DashboardStatsProps) {
  return (
    <section aria-label="Overview statistics" className="mb-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statisticCards.map(({ key, label, description, icon: Icon }) => (
          <article
            className="rounded-xl border border-border bg-surface p-4 sm:p-5"
            key={key}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium leading-5 text-muted">{label}</p>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
                <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
              {statistics[key] === null ? "—" : statistics[key]?.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-subtle">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
