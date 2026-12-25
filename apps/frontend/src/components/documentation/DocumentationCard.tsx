import { ArrowUpRight, FileText, GitCommitHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { TechnicalDocument } from "../../types/documentation";
import type { Repository } from "../../types/repository";
import type { TechnicalReport } from "../../types/report";
import { documentationCategoryLabels } from "../../data/documentationMockData";
import { formatDate } from "../../utils/formatDate";
import DocumentationStatusBadge from "./DocumentationStatusBadge";

interface DocumentationCardProps {
  document: TechnicalDocument;
  repository?: Repository;
  report?: TechnicalReport;
}

export default function DocumentationCard({
  document,
  repository,
  report,
}: DocumentationCardProps) {
  return (
    <article className="grid gap-3 border-b border-border/70 px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1.7fr)_minmax(130px,0.8fr)_minmax(110px,0.7fr)_auto] sm:items-center sm:px-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted">
          <FileText aria-hidden="true" size={15} />
        </span>
        <div className="min-w-0">
          <Link
            className="inline-flex max-w-full items-center gap-1 text-sm font-medium text-foreground hover:text-accent"
            to={`/documentation/${encodeURIComponent(document.id)}`}
          >
            <span className="truncate">{document.title}</span>
            <ArrowUpRight aria-hidden="true" className="shrink-0" size={13} />
          </Link>
          <p className="mt-1 truncate text-xs text-muted">
            {repository
              ? `${repository.owner}/${repository.name}`
              : "Repository unavailable"}
            <span className="px-1">·</span>
            {documentationCategoryLabels[document.category]}
          </p>
          {report ? (
            <Link
              className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-[10px] text-accent hover:text-[#b4d7ff]"
              onClick={(event) => event.stopPropagation()}
              to={`/reports/${encodeURIComponent(report.id)}`}
            >
              Related report: {report.title}
            </Link>
          ) : document.relatedReportId ? (
            <p className="mt-1 text-[10px] text-subtle">
              Associated report unavailable
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-subtle">
        <GitCommitHorizontal
          aria-hidden="true"
          className="shrink-0"
          size={14}
        />
        {document.latestCommitSha ? (
          <code>{document.latestCommitSha.slice(0, 8)}</code>
        ) : (
          <span>Commit unavailable</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DocumentationStatusBadge status={document.status} />
        <time
          className="text-[11px] text-subtle"
          dateTime={document.updatedAt}
        >
          {formatDate(document.updatedAt)}
        </time>
      </div>
      <Link
        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
        to={`/documentation/${encodeURIComponent(document.id)}`}
      >
        Open
      </Link>
    </article>
  );
}
