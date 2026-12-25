import {
  ArrowLeft,
  ExternalLink,
  FileCode2,
  GitCommitHorizontal,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import AnalysisLimitations from "../../components/analysis/AnalysisLimitations";
import FindingsList from "../../components/analysis/FindingsList";
import AnalysisStatusBadge from "../../components/analysis/AnalysisStatusBadge";
import AnalysisSummary from "../../components/analysis/AnalysisSummary";
import SpecialistAgentCard from "../../components/analysis/SpecialistAgentCard";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import { useRepositories } from "../../context/RepositoryContext";
import { useReports } from "../../context/ReportContext";
import { useAnalyses } from "../../context/AnalysisContext";
import { formatDate, formatDateTime } from "../../utils/formatDate";

export default function AnalysisDetailsPage() {
  const { analysisId } = useParams();
  const { repositories } = useRepositories();
  const { reports } = useReports();
  const { analyses } = useAnalyses();
  const record = analyses.find((analysis) => analysis.id === analysisId);
  const repository = record
    ? repositories.find((item) => item.id === record.repository_id)
    : undefined;

  if (!record) {
    return (
      <>
        <PageHeader
          description="The analysis may have been removed or is not in this demo session."
          title="Analysis not found"
        />
        <section className="rounded-xl border border-border bg-surface">
          <EmptyState
            description="Return to analysis history to choose another commit analysis."
            icon={FileCode2}
            title="This analysis is unavailable"
          />
          <div className="-mt-5 pb-6 text-center">
            <Link
              className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface-raised px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-[#192943]"
              to="/code-analysis"
            >
              Back to analysis history
            </Link>
          </div>
        </section>
      </>
    );
  }

  const repositoryName =
    repository?.name ?? record.repository.split("/").at(-1) ?? record.repository;
  const commitTimestamp = record.commit_information.timestamp;
  const associatedReports = reports.filter(
    (report) => report.analysisId === record.id,
  );

  return (
    <>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-foreground"
        to="/code-analysis"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        Back to analysis history
      </Link>

      <header className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-subtle">
              Commit analysis
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              <Link
                className="text-muted hover:text-accent"
                to={`/repositories/${encodeURIComponent(record.repository_id)}`}
              >
                {repositoryName}
              </Link>
            </h1>
          </div>
          <AnalysisStatusBadge status={record.analysis_status} />
        </div>

        <p className="mt-4 max-w-4xl text-sm leading-6 text-foreground">
          {record.commit_message}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <GitCommitHorizontal
              aria-hidden="true"
              className="text-subtle"
              size={14}
            />
            <code className="break-all">{record.commit_id}</code>
          </span>
          <span aria-hidden="true" className="text-border">
            ·
          </span>
          <span>{record.commit_information.author ?? "Author unavailable"}</span>
          {commitTimestamp && (
            <>
              <span aria-hidden="true" className="text-border">
                ·
              </span>
              <time dateTime={commitTimestamp}>
                {formatDateTime(commitTimestamp)}
              </time>
            </>
          )}
          {record.commit_information.github_url && (
            <a
              className="inline-flex items-center gap-1.5 text-accent hover:text-[#b4d7ff]"
              href={record.commit_information.github_url}
              rel="noreferrer"
              target="_blank"
            >
              View commit
              <ExternalLink aria-hidden="true" size={12} />
            </a>
          )}
        </div>

        <p className="mt-2 text-[10px] text-subtle">
          Analysis generated{" "}
          <time dateTime={record.generated_at}>
            {formatDate(record.generated_at)}
          </time>
        </p>
      </header>

      <AnalysisSummary record={record} />

      <section aria-labelledby="specialist-results-heading" className="mb-5">
        <div className="mb-3">
          <h2
            className="text-sm font-semibold text-foreground"
            id="specialist-results-heading"
          >
            Specialist agent results
          </h2>
          <p className="mt-1 text-xs text-subtle">
            B02 and B03 results are shown as returned by the B01 orchestrator.
          </p>
        </div>
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <SpecialistAgentCard
            agentId="agent_2_1"
            description="Code understanding · changed files and code structures"
            result={record.agents.agent_2_1}
            title="Code Understanding"
          />
          <SpecialistAgentCard
            agentId="agent_2_2"
            description="Dependency, architecture, API and database impacts"
            result={record.agents.agent_2_2}
            title="Dependency, Architecture & API Analysis"
          />
        </div>
      </section>

      <FindingsList findings={record.findings} />
      <AnalysisLimitations record={record} />
      <section
        aria-labelledby="associated-reports-heading"
        className="mt-5 overflow-hidden rounded-xl border border-border bg-surface"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2
              className="text-sm font-semibold text-foreground"
              id="associated-reports-heading"
            >
              Associated reports
            </h2>
            <p className="mt-1 text-xs text-subtle">
              Reports generated from this analysis
            </p>
          </div>
          <Link
            className="text-xs font-medium text-accent hover:text-[#b4d7ff]"
            to={`/reports?analysisId=${encodeURIComponent(record.id)}&generate=1`}
          >
            Generate Report
          </Link>
        </div>
        <div className="divide-y divide-border/70 px-4 sm:px-5">
          {associatedReports.length > 0 ? (
            associatedReports.map((report) => (
              <Link
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs hover:text-accent"
                key={report.id}
                to={`/reports/${encodeURIComponent(report.id)}`}
              >
                <span className="font-medium text-foreground">
                  {report.title}
                </span>
                <span className="text-muted">{report.status}</span>
              </Link>
            ))
          ) : (
            <p className="py-4 text-xs text-muted">
              No reports have been generated from this analysis yet.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
