import {
  ArrowUpRight,
  BookOpenText,
  GitBranch,
  GitCommitHorizontal,
  Settings2,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Repository } from "../../types/repository";
import { formatRelativeTime } from "../../utils/formatDate";
import ActionLink from "../common/ActionLink";
import StatusBadge from "../common/StatusBadge";

interface RepositoryCardProps {
  repository: Repository;
  onSettings: (repository: Repository) => void;
}

export default function RepositoryCard({
  repository,
  onSettings,
}: RepositoryCardProps) {
  return (
    <article className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              className="truncate text-sm font-semibold text-foreground hover:text-accent"
              to={`/repositories/${encodeURIComponent(repository.id)}`}
            >
              {repository.name}
            </Link>
            <StatusBadge status={repository.analysisStatus} />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
            <a
              className="hover:text-accent"
              href={repository.url}
              rel="noreferrer"
              target="_blank"
            >
              {repository.owner}
            </a>
            <span aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1.5">
              <GitBranch aria-hidden="true" size={13} />
              {repository.defaultBranch}
            </span>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10px] capitalize text-subtle">
              {repository.visibility}
            </span>
          </div>
        </div>
        <p className="text-[11px] text-subtle">
          {repository.totalAnalyses}{" "}
          {repository.totalAnalyses === 1 ? "analysis" : "analyses"}
        </p>
      </div>

      <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted">
        {repository.description || "No description provided."}
      </p>

      <div className="mt-4 rounded-lg border border-border/70 bg-background px-3 py-2.5">
        <p className="truncate text-xs font-medium text-foreground">
          {repository.latestCommit.message}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
          <GitCommitHorizontal aria-hidden="true" size={13} />
          <code>{repository.latestCommit.sha.slice(0, 7)}</code>
          <span aria-hidden="true">·</span>
          <span>{repository.latestCommit.author}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={repository.latestCommit.committedAt}>
            {formatRelativeTime(repository.latestCommit.committedAt)}
          </time>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-subtle">
        <span>
          Last analysis{" "}
          <span className="text-muted">
            {repository.lastAnalyzedAt
              ? formatRelativeTime(repository.lastAnalyzedAt)
              : "Not analyzed yet"}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <BookOpenText aria-hidden="true" size={13} />
          {repository.visibility === "private" ? "Private repository" : "Public repository"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
        <ActionLink
          className="min-h-8 px-2.5 py-1.5"
          icon={ArrowUpRight}
          to={`/repositories/${encodeURIComponent(repository.id)}`}
          variant="secondary"
        >
          View Repository
        </ActionLink>
        <ActionLink
          className="min-h-8 px-2.5 py-1.5"
          to="/code-analysis"
          variant="subtle"
        >
          Analysis History
        </ActionLink>
        <ActionLink
          className="min-h-8 px-2.5 py-1.5"
          to={`/reports?repositoryId=${encodeURIComponent(repository.id)}&generate=1`}
          variant="subtle"
        >
          Generate Report
        </ActionLink>
        <button
          className="inline-flex min-h-8 items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={() => onSettings(repository)}
          type="button"
        >
          <Settings2 aria-hidden="true" size={14} />
          Repository Settings
        </button>
      </div>
    </article>
  );
}
