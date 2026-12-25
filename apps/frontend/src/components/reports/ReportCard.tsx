import { ArrowUpRight, Clock3, GitCommitHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { TechnicalReport } from "../../types/report";
import { formatDate } from "../../utils/formatDate";
import { reportTypeLabel } from "../../utils/reportLabels";
import ReportActions from "./ReportActions";
import ReportStatusBadge from "./ReportStatusBadge";

interface ReportCardProps {
  report: TechnicalReport;
  onEdit: () => void;
  onArchive: () => void;
}

export default function ReportCard({
  report,
  onEdit,
  onArchive,
}: ReportCardProps) {
  return (
    <article className="grid gap-4 border-b border-border/70 px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1.5fr)_minmax(120px,0.7fr)_minmax(120px,0.7fr)_auto] sm:items-center sm:px-5">
      <div className="min-w-0">
        <Link
          className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-foreground hover:text-accent"
          to={`/reports/${encodeURIComponent(report.id)}`}
        >
          <span className="truncate">{report.title}</span>
          <ArrowUpRight aria-hidden="true" className="shrink-0" size={14} />
        </Link>
        <p className="mt-1 truncate text-xs text-muted">
          {report.repositoryName} <span className="px-1">·</span>{" "}
          {reportTypeLabel(report.type)}
        </p>
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-subtle">
          {report.description || "No description provided."}
        </p>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <GitCommitHorizontal
          aria-hidden="true"
          className="shrink-0 text-subtle"
          size={15}
        />
        <code className="truncate">{report.commitId.slice(0, 8)}</code>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-subtle">
        <ReportStatusBadge status={report.status} />
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 aria-hidden="true" size={13} />
            Updated {formatDate(report.metadata.updatedAt)}
          </span>
          <span className="block text-[10px] text-subtle">
            Created {formatDate(report.metadata.createdAt)}
          </span>
          <span className="block text-[10px] text-subtle">
            Generated {formatDate(report.metadata.generatedAt)}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <ReportActions
          compact
          onArchive={onArchive}
          onEdit={onEdit}
          report={report}
        />
        <Link
          aria-label={`View ${report.title}`}
          className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
          to={`/reports/${encodeURIComponent(report.id)}`}
        >
          View
        </Link>
      </div>
    </article>
  );
}
