import { Search } from "lucide-react";
import type {
  RepositoryAnalysisStatus,
  RepositoryVisibility,
} from "../../types/repository";

export type RepositoryStatusFilter = RepositoryAnalysisStatus | "all";
export type RepositoryVisibilityFilter = RepositoryVisibility | "all";
export type RepositorySortOrder = "name" | "recently_analyzed";

interface RepositoryFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  status: RepositoryStatusFilter;
  onStatusChange: (value: RepositoryStatusFilter) => void;
  visibility: RepositoryVisibilityFilter;
  onVisibilityChange: (value: RepositoryVisibilityFilter) => void;
  sortOrder: RepositorySortOrder;
  onSortOrderChange: (value: RepositorySortOrder) => void;
}

export default function RepositoryFilters({
  query,
  onQueryChange,
  status,
  onStatusChange,
  visibility,
  onVisibilityChange,
  sortOrder,
  onSortOrderChange,
}: RepositoryFiltersProps) {
  return (
    <section
      aria-label="Search, filter, and sort repositories"
      className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(150px,190px))]"
    >
      <label className="relative block">
        <span className="sr-only">Search by repository name or owner</span>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          size={15}
        />
        <input
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2]"
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search name or owner"
          type="search"
          value={query}
        />
      </label>
      <label>
        <span className="sr-only">Filter by repository status</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (
              value === "all" ||
              value === "completed" ||
              value === "in_progress" ||
              value === "failed" ||
              value === "not_started"
            ) {
              onStatusChange(value);
            }
          }}
          value={status}
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="in_progress">In progress</option>
          <option value="failed">Failed</option>
          <option value="not_started">Not analyzed</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by visibility</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (value === "all" || value === "public" || value === "private") {
              onVisibilityChange(value);
            }
          }}
          value={visibility}
        >
          <option value="all">All visibility</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Sort repositories</span>
        <select
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-muted outline-none focus:border-[#5275a2]"
          onChange={(event) => {
            const value = event.target.value;

            if (value === "name" || value === "recently_analyzed") {
              onSortOrderChange(value);
            }
          }}
          value={sortOrder}
        >
          <option value="recently_analyzed">Recently analyzed</option>
          <option value="name">Name (A–Z)</option>
        </select>
      </label>
    </section>
  );
}
