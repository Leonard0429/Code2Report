import { useState } from "react";
import { ArrowLeft, ArrowUpRight, GitBranch, GitCommitHorizontal } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import ReportActions from "../../components/reports/ReportActions";
import ReportContent from "../../components/reports/ReportContent";
import ReportEditor from "../../components/reports/ReportEditor";
import ReportStatusBadge from "../../components/reports/ReportStatusBadge";
import { useReports } from "../../context/ReportContext";
import { useAnalyses } from "../../context/AnalysisContext";
import type { ReportUpdate } from "../../types/report";
import { formatDateTime } from "../../utils/formatDate";
import { reportTypeLabel } from "../../utils/reportLabels";

export default function ReportDetailsPage() {
  const { reportId } = useParams();
  const { reports, updateReport, archiveReport } = useReports();
  const { analyses } = useAnalyses();
  const [searchParams, setSearchParams] = useSearchParams();
  const report = reports.find((item) => item.id === reportId);
  const [isEditing, setIsEditing] = useState(
    searchParams.get("edit") === "1",
  );

  if (!report) {
    return (
      <>
        <PageHeader
          description="The report may have been removed or the address may be incorrect."
          title="Report not found"
        />
        <Link
          className="inline-flex items-center gap-2 text-sm text-accent hover:text-[#b4d7ff]"
          to="/reports"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Back to Reports
        </Link>
      </>
    );
  }

  const selectedReportId = report.id;
  const sourceAnalysis = analyses.find((analysis) => analysis.id === report.analysisId);

  async function save(update: ReportUpdate) {
    try {
      await updateReport(selectedReportId, update);
      setIsEditing(false);
      setSearchParams({});
    } catch {
      // The shared API status notice reports persistence errors.
    }
  }

  function cancelEdit() {
    setIsEditing(false);
    setSearchParams({});
  }

  return (
    <>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-foreground"
        to="/reports"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        All reports
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          className="mb-0 min-w-[min(100%,420px)] flex-1"
          description={report.description || reportTypeLabel(report.type)}
          title={report.title}
        />
        <ReportActions
          onArchive={
            report.status !== "archived"
                ? () => { void archiveReport(report.id).catch(() => undefined); }
              : undefined
          }
          onEdit={() => setIsEditing(true)}
          report={report}
        />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-border bg-surface px-4 py-4">
        <ReportStatusBadge status={report.status} />
        <span className="inline-flex items-center gap-2 text-xs text-muted">
          <GitBranch aria-hidden="true" className="text-subtle" size={14} />
          <Link
            className="hover:text-accent"
            to={`/repositories/${encodeURIComponent(report.repositoryId)}`}
          >
            {report.repositoryName}
          </Link>
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted">
          <GitCommitHorizontal
            aria-hidden="true"
            className="text-subtle"
            size={14}
          />
          <code>{report.commitId.slice(0, 8)}</code>
        </span>
        <span className="text-xs text-subtle">
          Updated {formatDateTime(report.metadata.updatedAt)}
        </span>
        <span className="text-xs text-subtle">
          Created {formatDateTime(report.metadata.createdAt)}
        </span>
        <span className="text-xs text-subtle">
          Generated {formatDateTime(report.metadata.generatedAt)}
        </span>
        {report.metadata.demoGenerated && (
          <span className="rounded-full border border-[#344966] bg-[#101c2e] px-2.5 py-1 text-[10px] font-medium text-muted">
            Demo-generated
          </span>
        )}
      </div>

      {isEditing ? (
        <ReportEditor
          onCancel={cancelEdit}
          onSave={save}
          report={report}
        />
      ) : (
        <article className="overflow-hidden rounded-xl border border-border bg-surface">
          <header className="border-b border-border bg-[#101c2e]/70 px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-subtle">
                  {reportTypeLabel(report.type)}
                </p>
                <p className="mt-2 text-xs text-muted">
                  Created {formatDateTime(report.metadata.createdAt)}
                </p>
              </div>
              {sourceAnalysis ? (
                <Link
                  className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
                  to={`/code-analysis/${encodeURIComponent(report.analysisId)}`}
                >
                  Source analysis
                  <ArrowUpRight aria-hidden="true" size={14} />
                </Link>
              ) : (
                <span className="text-xs text-subtle">
                  Source analysis is unavailable.
                </span>
              )}
            </div>
          </header>
          {report.sections.length > 0 ? (
            <ReportContent sections={report.sections} />
          ) : (
            <p className="px-5 py-12 text-center text-sm text-muted">
              This report has no sections.
            </p>
          )}
        </article>
      )}
    </>
  );
}
