import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import AnalysisFilters from "../../components/analysis/AnalysisFilters";
import type {
  AnalysisSeverityFilter,
  AnalysisSortOrder,
  AnalysisStatusFilter,
} from "../../components/analysis/AnalysisFilters";
import AnalysisList from "../../components/analysis/AnalysisList";
import AnalysisStats from "../../components/analysis/AnalysisStats";
import { useRepositories } from "../../context/RepositoryContext";
import { useAnalyses } from "../../context/AnalysisContext";

const pageSize = 3;

export default function AnalysisHistoryPage() {
  const { repositories } = useRepositories();
  const { analyses } = useAnalyses();
  const [query, setQuery] = useState("");
  const [repositoryId, setRepositoryId] = useState("all");
  const [status, setStatus] = useState<AnalysisStatusFilter>("all");
  const [severity, setSeverity] = useState<AnalysisSeverityFilter>("all");
  const [sortOrder, setSortOrder] = useState<AnalysisSortOrder>("newest");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = analyses.filter((record) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        record.repository.toLowerCase().includes(normalizedQuery) ||
        record.commit_message.toLowerCase().includes(normalizedQuery) ||
        record.commit_id.toLowerCase().includes(normalizedQuery);
      const matchesRepository =
        repositoryId === "all" || record.repository_id === repositoryId;
      const matchesStatus =
        status === "all" || record.analysis_status === status;
      const matchesSeverity =
        severity === "all" ||
        record.findings.some((finding) => finding.severity === severity);

      return (
        matchesQuery && matchesRepository && matchesStatus && matchesSeverity
      );
    });

    return filtered.sort((left, right) => {
      const timestampDifference =
        Date.parse(right.generated_at) - Date.parse(left.generated_at);
      return sortOrder === "newest"
        ? timestampDifference
        : -timestampDifference;
    });
  }, [analyses, query, repositoryId, severity, sortOrder, status]);

  const hasFilters =
    query.trim().length > 0 ||
    repositoryId !== "all" ||
    status !== "all" ||
    severity !== "all";

  function clearFilters() {
    setQuery("");
    setRepositoryId("all");
    setStatus("all");
    setSeverity("all");
    setSortOrder("newest");
    setVisibleCount(pageSize);
  }

  return (
    <>
      <PageHeader
        description="Explore previous commit analyses and understand the impact of code changes."
        title="Analysis History"
      />

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-[#344966] bg-[#101c2e] px-4 py-3">
        <span className="mt-0.5 size-2 shrink-0 rounded-full bg-accent" />
        <p className="text-xs leading-5 text-muted">
          Imported B01 analysis JSON is preserved with each database record.
          Specialist results appear only when present in the original analysis.
        </p>
      </div>

      <AnalysisStats records={analyses} />

      <div className="mb-3">
        <h2 className="text-sm font-semibold text-foreground">
          Commit analyses
        </h2>
        <p className="mt-1 text-xs text-subtle">
          Search commit history and filter the consolidated Agent B01 results.
        </p>
      </div>

      <AnalysisFilters
        onQueryChange={(value) => {
          setQuery(value);
          setVisibleCount(pageSize);
        }}
        onRepositoryChange={(value) => {
          setRepositoryId(value);
          setVisibleCount(pageSize);
        }}
        onSeverityChange={(value) => {
          setSeverity(value);
          setVisibleCount(pageSize);
        }}
        onSortOrderChange={setSortOrder}
        onStatusChange={(value) => {
          setStatus(value);
          setVisibleCount(pageSize);
        }}
        query={query}
        repositories={repositories}
        repositoryId={repositoryId}
        severity={severity}
        sortOrder={sortOrder}
        status={status}
      />

      <AnalysisList
        hasFilters={hasFilters}
        hasMore={visibleCount < filteredRecords.length}
        onClearFilters={clearFilters}
        onLoadMore={() => setVisibleCount((count) => count + pageSize)}
        records={filteredRecords.slice(0, visibleCount)}
        totalCount={filteredRecords.length}
        visibleCount={Math.min(visibleCount, filteredRecords.length)}
      />
    </>
  );
}
