import { ArrowUpRight, FileCode2, GitCommitHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { AnalysisRecord } from "../../types/analysis";
import type { Repository } from "../../types/repository";
import { formatDate } from "../../utils/formatDate";
import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";

interface RecentAnalysesProps {
  analyses: AnalysisRecord[] | null;
  repositories: Repository[];
}

export default function RecentAnalyses({ analyses, repositories }: RecentAnalysesProps) {
  return (
    <section aria-labelledby="recent-analyses-heading" className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground" id="recent-analyses-heading">Recent analyses</h2>
          <p className="mt-1 text-xs text-subtle">Latest persisted B01 commit analyses</p>
        </div>
        <Link className="shrink-0 text-xs font-medium text-accent hover:text-[#b4d7ff]" to="/code-analysis">View all</Link>
      </div>
      <div className="divide-y divide-border/70 px-4 sm:px-5">
        {analyses === null ? (
          <p className="py-5 text-xs text-amber-200" role="status">Analyses could not be loaded from the backend.</p>
        ) : analyses.length === 0 ? (
          <EmptyState description="Commit analyses will appear here after an analysis record is saved." icon={FileCode2} title="No analyses available" />
        ) : analyses.map((analysis) => {
          const repositoryName = repositories.find((repository) => repository.id === analysis.repository_id)?.name
            ?? analysis.repository.split("/").at(-1)
            ?? analysis.repository;
          return (
            <article className="py-4 first:pt-4 last:pb-4" key={analysis.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">{repositoryName}</p>
                  <p className="mt-1.5 line-clamp-1 text-xs text-muted">{analysis.commit_message}</p>
                </div>
                <StatusBadge status={analysis.analysis_status} />
              </div>
              <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-subtle">{analysis.summary}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] text-subtle">
                  <GitCommitHorizontal aria-hidden="true" size={12} />
                  <code>{analysis.commit_id.slice(0, 7)}</code>
                  <span aria-hidden="true">·</span>
                  <time dateTime={analysis.generated_at}>{formatDate(analysis.generated_at)}</time>
                </span>
                <Link className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-accent" to={`/code-analysis/${encodeURIComponent(analysis.id)}`}>
                  View analysis <ArrowUpRight aria-hidden="true" size={13} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
