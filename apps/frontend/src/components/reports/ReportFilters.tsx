import { Search } from "lucide-react";
import type { Repository } from "../../types/repository";
import type { ReportStatus, ReportType } from "../../types/report";

export type ReportStatusFilter = ReportStatus | "all";
export type ReportTypeFilter = ReportType | "all";
export type ReportSortOrder = "newest" | "oldest";

interface ReportFiltersProps {
  query: string;
  repositoryId: string;
  type: ReportTypeFilter;
  status: ReportStatusFilter;
  sortOrder: ReportSortOrder;
  repositories: Repository[];
  onQueryChange: (value: string) => void;
  onRepositoryChange: (value: string) => void;
  onTypeChange: (value: ReportTypeFilter) => void;
  onStatusChange: (value: ReportStatusFilter) => void;
  onSortOrderChange: (value: ReportSortOrder) => void;
}

const fieldClass =
  "h-10 rounded-lg border border-border bg-surface-raised px-3 text-xs text-foreground outline-none transition focus:border-[#5276a4]";

const reportTypes: { value: ReportType; label: string }[] = [
  { value: "code_change", label: "Code Change" },
  { value: "architecture_impact", label: "Architecture Impact" },
  { value: "api_database_impact", label: "API & Database Impact" },
  { value: "comprehensive", label: "Comprehensive" },
];

export default function ReportFilters({
  query,
  repositoryId,
  type,
  status,
  sortOrder,
  repositories,
  onQueryChange,
  onRepositoryChange,
  onTypeChange,
  onStatusChange,
  onSortOrderChange,
}: ReportFiltersProps) {
  return (
    <section
      aria-label="Filter reports"
      className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-border bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(130px,1fr))]"
    >
      <label className="relative">
        <span className="sr-only">Search reports</span>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          size={15}
        />
        <input
          className={`${fieldClass} w-full pl-9`}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search title, repository, commit..."
          type="search"
          value={query}
        />
      </label>
      <label>
        <span className="sr-only">Filter by repository</span>
        <select
          className={`${fieldClass} w-full`}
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
        <span className="sr-only">Filter by report type</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) => onTypeChange(event.target.value as ReportTypeFilter)}
          value={type}
        >
          <option value="all">All types</option>
          {reportTypes.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by status</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) =>
            onStatusChange(event.target.value as ReportStatusFilter)
          }
          value={status}
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="generated">Generated</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Sort reports</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) =>
            onSortOrderChange(event.target.value as ReportSortOrder)
          }
          value={sortOrder}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </label>
    </section>
  );
}
