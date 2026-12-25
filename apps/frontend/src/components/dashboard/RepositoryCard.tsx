import { ArrowUpRight, GitBranch, GitCommitHorizontal } from "lucide-react";
import ActionLink from "../common/ActionLink";
import StatusBadge from "../common/StatusBadge";
import type { Repository } from "../../types/repository";
import { formatRelativeTime } from "../../utils/formatDate";

interface RepositoryCardProps {
  repository: Repository;
}

export default function RepositoryCard({ repository }: RepositoryCardProps) {
  return (
    <article className="rounded-lg border border-border bg-[#0d1728] p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {repository.owner}
            <span className="px-1 text-subtle">/</span>
            {repository.name}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch aria-hidden="true" size={13} />
              {repository.defaultBranch}
            </span>
            <span>Updated {formatRelativeTime(repository.latestCommit.committedAt)}</span>
          </div>
        </div>
        <StatusBadge status={repository.analysisStatus} />
      </div>

      <div className="mt-4 rounded-md border border-border/70 bg-surface px-3 py-2.5">
        <p className="truncate text-xs font-medium text-foreground">
          {repository.latestCommit.message}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
          <GitCommitHorizontal aria-hidden="true" size={13} />
          <code>{repository.latestCommit.sha.slice(0, 7)}</code>
          <span aria-hidden="true">·</span>
          <span>{repository.latestCommit.author}</span>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-subtle">
          Last analysis{" "}
          <span className="text-muted">
            {repository.lastAnalyzedAt
              ? formatRelativeTime(repository.lastAnalyzedAt)
              : "Not analyzed yet"}
          </span>
        </p>
        <ActionLink
          className="min-h-8 px-2.5 py-1.5"
          icon={ArrowUpRight}
          to={`/repositories/${encodeURIComponent(repository.id)}`}
          variant="subtle"
        >
          View repository
        </ActionLink>
      </div>
    </article>
  );
}
