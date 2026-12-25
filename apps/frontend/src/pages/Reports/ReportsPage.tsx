import { useEffect, useMemo, useState } from "react";
import { FilePlus2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import GenerateReportModal from "../../components/reports/GenerateReportModal";
import ReportCard from "../../components/reports/ReportCard";
import ReportFilters from "../../components/reports/ReportFilters";
import type {
  ReportSortOrder,
  ReportStatusFilter,
  ReportTypeFilter,
} from "../../components/reports/ReportFilters";
import ReportStats from "../../components/reports/ReportStats";
import { useReports } from "../../context/ReportContext";
import { useRepositories } from "../../context/RepositoryContext";
import { useAnalyses } from "../../context/AnalysisContext";
import type { NewReportInput } from "../../types/report";

export default function ReportsPage() {
  const { reports, generateReport, archiveReport } = useReports();
  const { analyses } = useAnalyses();
  const { repositories } = useRepositories();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [repositoryId, setRepositoryId] = useState(
    searchParams.get("repositoryId") ?? "all",
  );
  const [type, setType] = useState<ReportTypeFilter>("all");
  const [status, setStatus] = useState<ReportStatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<ReportSortOrder>("newest");
  const isGeneratorOpen = searchParams.get("generate") === "1";

  useEffect(() => {
    setRepositoryId(searchParams.get("repositoryId") ?? "all");
  }, [searchParams]);

  const filteredReports = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return reports
      .filter((report) => {
        const matchesQuery =
          !normalizedQuery ||
          report.title.toLowerCase().includes(normalizedQuery) ||
          report.repositoryName.toLowerCase().includes(normalizedQuery) ||
          report.commitId.toLowerCase().includes(normalizedQuery);
        const matchesRepository =
          repositoryId === "all" || report.repositoryId === repositoryId;
        const matchesType = type === "all" || report.type === type;
        const matchesStatus = status === "all" || report.status === status;
        return matchesQuery && matchesRepository && matchesType && matchesStatus;
      })
      .sort((left, right) => {
        const difference =
          Date.parse(right.metadata.updatedAt) -
          Date.parse(left.metadata.updatedAt);
        return sortOrder === "newest" ? difference : -difference;
      });
  }, [query, repositoryId, reports, sortOrder, status, type]);

  function closeGenerator() {
    const next = new URLSearchParams(searchParams);
    next.delete("generate");
    next.delete("analysisId");
    setSearchParams(next, { replace: true });
  }

  async function createReport(input: NewReportInput) {
    try {
      const report = await generateReport(input);
      if (!report) return;
      closeGenerator();
      navigate(`/reports/${encodeURIComponent(report.id)}`);
    } catch {
      // The shared API status notice reports persistence errors.
    }
  }

  function openGenerator() {
    const next = new URLSearchParams(searchParams);
    next.set("generate", "1");
    setSearchParams(next);
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          className="mb-0"
          description="Manage technical reports generated from your repository code analyses."
          title="Reports"
        />
        <button
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-3.5 py-2 text-xs font-semibold text-[#091424] transition-colors hover:border-[#a8d0ff] hover:bg-[#a8d0ff]"
          onClick={openGenerator}
          type="button"
        >
          <FilePlus2 aria-hidden="true" size={15} />
          Generate Report
        </button>
      </div>

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-[#344966] bg-[#101c2e] px-4 py-3">
        <span className="mt-0.5 size-2 shrink-0 rounded-full bg-accent" />
        <p className="text-xs leading-5 text-muted">
          Reports are composed from the selected B01 record and stored in
          Code2Report. They do not publish or synchronize to external services.
        </p>
      </div>

      <ReportStats reports={reports} />
      <ReportFilters
        onQueryChange={setQuery}
        onRepositoryChange={setRepositoryId}
        onSortOrderChange={setSortOrder}
        onStatusChange={setStatus}
        onTypeChange={setType}
        query={query}
        repositories={repositories}
        repositoryId={repositoryId}
        sortOrder={sortOrder}
        status={status}
        type={type}
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Technical reports
            </h2>
            <p className="mt-1 text-xs text-subtle">
              {filteredReports.length}{" "}
              {filteredReports.length === 1 ? "report" : "reports"} shown
            </p>
          </div>
          {(query || repositoryId !== "all" || type !== "all" || status !== "all") && (
            <button
              className="text-xs font-medium text-muted hover:text-foreground"
              onClick={() => {
                setQuery("");
                setRepositoryId("all");
                setType("all");
                setStatus("all");
                setSortOrder("newest");
                setSearchParams({}, { replace: true });
              }}
              type="button"
            >
              Clear filters
            </button>
          )}
        </div>
        {filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <ReportCard
              key={report.id}
              onArchive={() => { void archiveReport(report.id).catch(() => undefined); }}
              onEdit={() =>
                navigate(`/reports/${encodeURIComponent(report.id)}?edit=1`)
              }
              report={report}
            />
          ))
        ) : (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              {reports.length === 0
                ? "No reports yet"
                : "No reports match these filters"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-muted">
              {reports.length === 0
                ? "Generate a demo report from an available commit analysis to get started."
                : "Try another search or clear the selected filters."}
            </p>
            {reports.length === 0 && (
              <button
                className="mt-4 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff]"
                onClick={openGenerator}
                type="button"
              >
                Generate Report
              </button>
            )}
          </div>
        )}
      </section>

      {isGeneratorOpen && (
        <GenerateReportModal
          analyses={analyses}
          initialAnalysisId={searchParams.get("analysisId") ?? undefined}
          initialRepositoryId={
            searchParams.get("repositoryId") === "all"
              ? undefined
              : searchParams.get("repositoryId") ?? undefined
          }
          onClose={closeGenerator}
          onGenerate={createReport}
          repositories={repositories}
        />
      )}
    </>
  );
}
