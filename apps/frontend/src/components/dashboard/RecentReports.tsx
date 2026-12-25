import { ArrowUpRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import type { TechnicalReport } from "../../types/report";
import { formatDate } from "../../utils/formatDate";
import { reportTypeLabel } from "../../utils/reportLabels";
import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";

interface RecentReportsProps {
  reports: TechnicalReport[] | null;
}

export default function RecentReports({ reports }: RecentReportsProps) {
  return (
    <section
      aria-labelledby="recent-reports-heading"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2
            className="text-sm font-semibold text-foreground"
            id="recent-reports-heading"
          >
            Recent reports
          </h2>
          <p className="mt-1 text-xs text-subtle">Persisted technical reports</p>
        </div>
        <Link
          className="shrink-0 text-xs font-medium text-accent hover:text-[#b4d7ff]"
          to="/reports"
        >
          View all reports
        </Link>
      </div>
      <div className="divide-y divide-border/70 px-4 sm:px-5">
        {reports === null ? (
          <p className="px-4 py-5 text-xs text-amber-200" role="status">
            Reports could not be loaded from the backend.
          </p>
        ) : reports.length > 0 ? (
          reports.map((report) => (
            <article
              className="flex items-start gap-3 py-4 first:pt-4 last:pb-4"
              key={report.id}
            >
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted">
                <FileText aria-hidden="true" size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {report.title}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-muted">
                      {report.repositoryName} <span className="px-1">·</span>{" "}
                      {reportTypeLabel(report.type)}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <time
                    className="text-[10px] text-subtle"
                    dateTime={report.metadata.updatedAt}
                  >
                    Updated {formatDate(report.metadata.updatedAt)}
                  </time>
                  <Link
                    aria-label={`Open report: ${report.title}`}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-accent"
                    to={`/reports/${encodeURIComponent(report.id)}`}
                  >
                    Open report
                    <ArrowUpRight aria-hidden="true" size={13} />
                  </Link>
                </div>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            description="Generated technical reports will appear here when records are available."
            icon={FileText}
            title="No reports generated"
          />
        )}
      </div>
    </section>
  );
}
