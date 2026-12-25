import {
  AlertTriangle,
  Activity,
  GitBranch,
  GitCommitHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Repository } from "../../types/repository";

interface RepositoryStatsProps {
  repositories: Repository[];
}

export default function RepositoryStats({
  repositories,
}: RepositoryStatsProps) {
  const statistics: {
    label: string;
    value: number;
    description: string;
    icon: LucideIcon;
  }[] = [
    {
      label: "Total repositories",
      value: repositories.length,
      description: "In this workspace",
      icon: GitBranch,
    },
    {
      label: "Active repositories",
      value: repositories.filter(
        ({ analysisStatus }) =>
          analysisStatus === "completed" || analysisStatus === "in_progress",
      ).length,
      description: "Analysis completed or in progress",
      icon: Activity,
    },
    {
      label: "Total analyses",
      value: repositories.reduce(
        (total, repository) => total + repository.totalAnalyses,
        0,
      ),
      description: "Across all repositories",
      icon: GitCommitHorizontal,
    },
    {
      label: "Requiring attention",
      value: repositories.filter(
        ({ analysisStatus }) =>
          analysisStatus === "failed" || analysisStatus === "not_started",
      ).length,
      description: "Failed or not yet analyzed",
      icon: AlertTriangle,
    },
  ];

  return (
    <section aria-label="Repository statistics" className="mb-6">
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
