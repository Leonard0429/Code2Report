import { Search } from "lucide-react";
import type {
  AnalysisStatus,
  FindingSeverity,
} from "../../types/analysis";

export type AnalysisStatusFilter = AnalysisStatus | "all";
export type AnalysisSeverityFilter = FindingSeverity | "all";
export type AnalysisSortOrder = "newest" | "oldest";

interface AnalysisFiltersProps {
  repositories: { id: string; name: string }[];
  query: string;
  onQueryChange: (value: string) => void;
  repositoryId: string;
  onRepositoryChange: (value: string) => void;
  status: AnalysisStatusFilter;
  onStatusChange: (value: AnalysisStatusFilter) => void;
  severity: AnalysisSeverityFilter;
  onSeverityChange: (value: AnalysisSeverityFilter) => void;
  sortOrder: AnalysisSortOrder;
  onSortOrderChange: (value: AnalysisSortOrder) => void;
}

export default function AnalysisFilters({
  repositories,
  query,
  onQueryChange,
  repositoryId,
  onRepositoryChange,
  status,
  onStatusChange,
  severity,
  onSeverityChange,
  sortOrder,
  onSortOrderChange,
}: AnalysisFiltersProps) {
  return (
    <section
      aria-label="Search, filter, and sort analysis history"
      className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_repeat(4,minmax(140px,180px))]"
    >
      <label className="relative block">
        <span className="sr-only">
          Search repository, commit message, or commit SHA
        </span>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          size={15}
        />
        <input
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2]"
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search repository, message, SHA"
          type="search"
          value={query}
        />
      </label>

      <label>
        <span className="sr-only">Filter by repository</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => onRepositoryChange(event.target.value)}
          value={repositoryId}
        >
          <option value="all">All repositories</option>
          {repositories.map((repository) => (
            <option key={repository.id} value={repository.id}>
              {repository.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by analysis status</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (
              value === "all" ||
              value === "completed" ||
              value === "partially_completed" ||
              value === "failed" ||
              value === "unknown"
            ) {
              onStatusChange(value);
            }
          }}
          value={status}
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="partially_completed">Partially completed</option>
          <option value="failed">Failed</option>
          <option value="unknown">Unknown</option>
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by highest finding severity</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (
              value === "all" ||
              value === "Critical" ||
              value === "High" ||
              value === "Medium" ||
              value === "Low"
            ) {
              onSeverityChange(value);
            }
          }}
          value={severity}
        >
          <option value="all">All severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </label>

      <label>
        <span className="sr-only">Sort analyses</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (value === "newest" || value === "oldest") {
              onSortOrderChange(value);
            }
          }}
          value={sortOrder}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
    </section>
  );
}
