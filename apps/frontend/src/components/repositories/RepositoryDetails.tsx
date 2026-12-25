import {
  ArrowLeft,
  ArrowUpRight,
  BookOpenText,
  ExternalLink,
  FileCode2,
  FileText,
  GitBranch,
  GitCommitHorizontal,
  Settings2,
} from "lucide-react";
import { Link } from "react-router-dom";
import type {
  Repository,
  RepositoryActivity,
  RepositoryAnalysisSummary,
} from "../../types/repository";
import type { TechnicalReport } from "../../types/report";
import type { TechnicalDocument } from "../../types/documentation";
import { formatDate, formatRelativeTime } from "../../utils/formatDate";
import { reportTypeLabel } from "../../utils/reportLabels";
import ActionLink from "../common/ActionLink";
import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";
import DocumentationRepositorySection from "../documentation/DocumentationRepositorySection";

interface RepositoryDetailsProps {
  repository: Repository;
  summary: RepositoryAnalysisSummary;
  activity: RepositoryActivity[];
  reports: TechnicalReport[];
  documents: TechnicalDocument[];
  onSettings: () => void;
}

export default function RepositoryDetails({
  repository,
  summary,
  activity,
  reports,
  documents,
  onSettings,
}: RepositoryDetailsProps) {
  const analysisMetrics = [
    { label: "Total analyses", value: summary.totalAnalyses.toLocaleString() },
    {
      label: "Latest analysis",
      value: summary.latestAnalysisAt
        ? formatRelativeTime(summary.latestAnalysisAt)
        : "None yet",
    },
    {
      label: "Completed",
      value: summary.completedAnalyses.toLocaleString(),
    },
    { label: "Failed", value: summary.failedAnalyses.toLocaleString() },
    { label: "Total findings", value: summary.totalFindings.toLocaleString() },
  ];

  return (
    <>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-foreground"
        to="/repositories"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        Back to repositories
      </Link>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-subtle">
            Repository details
          </p>
          <h1 className="break-all text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            <span className="text-muted">{repository.owner}/</span>
            {repository.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {repository.description || "No description provided."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-surface-raised px-3.5 py-2 text-xs font-medium text-foreground hover:bg-[#192943]"
            onClick={onSettings}
            type="button"
          >
            <Settings2 aria-hidden="true" size={15} />
            Repository Settings
          </button>
          <ActionLink icon={FileCode2} to="/code-analysis" variant="secondary">
            Analysis History
          </ActionLink>
          <ActionLink
            icon={FileText}
            to={`/reports?repositoryId=${encodeURIComponent(repository.id)}&generate=1`}
            variant="primary"
          >
            Generate Report
          </ActionLink>
        </div>
      </div>

      <section
        aria-labelledby="repository-information-heading"
        className="mb-5 overflow-hidden rounded-xl border border-border bg-surface"
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-4 sm:px-5">
          <GitBranch aria-hidden="true" className="text-subtle" size={16} />
          <h2
            className="text-sm font-semibold text-foreground"
            id="repository-information-heading"
          >
            Repository information
          </h2>
        </div>
        <dl className="grid gap-x-6 gap-y-5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
          <div className="min-w-0">
            <dt className="text-[11px] font-medium text-subtle">GitHub URL</dt>
            <dd className="mt-1.5 truncate">
              <a
                className="inline-flex max-w-full items-center gap-1.5 truncate text-xs text-accent hover:text-[#b4d7ff]"
                href={repository.url}
                rel="noreferrer"
                target="_blank"
              >
                <span className="truncate">{repository.url}</span>
                <ExternalLink aria-hidden="true" className="shrink-0" size={12} />
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-subtle">Default branch</dt>
            <dd className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-foreground">
              <GitBranch aria-hidden="true" className="text-subtle" size={13} />
              {repository.defaultBranch}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-subtle">Visibility</dt>
            <dd className="mt-1.5 text-xs capitalize text-foreground">
              {repository.visibility}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-subtle">Analysis status</dt>
            <dd className="mt-1.5">
              <StatusBadge status={repository.analysisStatus} />
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-subtle">Last analysis</dt>
            <dd className="mt-1.5 text-xs text-foreground">
              {repository.lastAnalyzedAt
                ? formatRelativeTime(repository.lastAnalyzedAt)
                : "Not analyzed yet"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-subtle">Latest commit</dt>
            <dd className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs text-foreground">
              <GitCommitHorizontal
                aria-hidden="true"
                className="shrink-0 text-subtle"
                size={13}
              />
              <code>{repository.latestCommit.sha.slice(0, 7)}</code>
              <span className="truncate text-muted">
                {repository.latestCommit.message}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="analysis-overview-heading" className="mb-5">
        <div className="mb-3 flex items-center gap-2">
          <FileCode2 aria-hidden="true" className="text-subtle" size={16} />
          <h2
            className="text-sm font-semibold text-foreground"
            id="analysis-overview-heading"
          >
            Analysis overview
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {analysisMetrics.map(({ label, value }) => (
            <article
              className="rounded-xl border border-border bg-surface p-4"
              key={label}
            >
              <p className="text-[11px] font-medium text-muted">{label}</p>
              <p className="mt-3 truncate text-lg font-semibold text-foreground">
                {value}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section
          aria-labelledby="repository-activity-heading"
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
            <div>
              <h2
                className="text-sm font-semibold text-foreground"
                id="repository-activity-heading"
              >
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-subtle">Recent commit analyses</p>
            </div>
            <div className="mt-5">
              <DocumentationRepositorySection
                documents={documents}
                repositoryId={repository.id}
              />
            </div>
            <ActionLink className="min-h-8 px-2.5 py-1.5" to="/code-analysis" variant="subtle">
              View history
            </ActionLink>
          </div>
          <div className="divide-y divide-border/70 px-4 sm:px-5">
            {activity.length > 0 ? (
              activity.map((item) => (
                <article className="py-4" key={item.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {item.commit.message}
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-subtle">
                        <code>{item.commit.sha.slice(0, 7)}</code>
                        <span aria-hidden="true">·</span>
                        <span>{item.commit.author}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={item.analyzedAt}>
                          {formatRelativeTime(item.analyzedAt)}
                        </time>
                      </p>
                    </div>
                    <StatusBadge status={item.analysisStatus} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-subtle">
                      {item.findingsCount}{" "}
                      {item.findingsCount === 1 ? "finding" : "findings"}
                    </span>
                    <Link
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-accent"
                      to={`/code-analysis/${encodeURIComponent(item.analysisId)}`}
                    >
                      View analysis
                      <ArrowUpRight aria-hidden="true" size={12} />
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState
                description="Commit activity and analysis results will appear here when available."
                icon={GitCommitHorizontal}
                title="No analysis activity yet"
              />
            )}
          </div>
        </section>

        <section
          aria-labelledby="repository-reports-heading"
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
            <div>
              <h2
                className="text-sm font-semibold text-foreground"
                id="repository-reports-heading"
              >
                Recent reports
              </h2>
              <p className="mt-1 text-xs text-subtle">
                Reports for this repository
              </p>
            </div>
            <ActionLink
              className="min-h-8 px-2.5 py-1.5"
              icon={BookOpenText}
              to="/reports"
              variant="subtle"
            >
              All reports
            </ActionLink>
          </div>
          <div className="divide-y divide-border/70 px-4 sm:px-5">
            {reports.length > 0 ? (
              reports.map((report) => (
                <article
                  className="flex items-start gap-3 py-4"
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
                        <p className="mt-1 text-[11px] text-muted">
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
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-accent"
                        to={`/reports/${encodeURIComponent(report.id)}`}
                      >
                        Open report
                        <ArrowUpRight aria-hidden="true" size={12} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <EmptyState
                description="Generated technical reports for this repository will appear here."
                icon={FileText}
                title="No reports available"
              />
            )}
          </div>
        </section>
      </div>
    </>
  );
}
