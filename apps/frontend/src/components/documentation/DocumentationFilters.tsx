import { Search } from "lucide-react";
import type { Repository } from "../../types/repository";
import type {
  DocumentationCategory,
  DocumentationStatus,
} from "../../types/documentation";
import {
  documentationCategoryLabels,
  documentationStatusLabels,
} from "../../data/documentationMockData";

export type DocumentationCategoryFilter = DocumentationCategory | "all";
export type DocumentationStatusFilter = DocumentationStatus | "all";
export type DocumentationSortOrder = "title" | "newest" | "oldest" | "status";

interface DocumentationFiltersProps {
  query: string;
  repositoryId: string;
  category: DocumentationCategoryFilter;
  status: DocumentationStatusFilter;
  sortOrder: DocumentationSortOrder;
  repositories: Repository[];
  onQueryChange: (value: string) => void;
  onRepositoryChange: (value: string) => void;
  onCategoryChange: (value: DocumentationCategoryFilter) => void;
  onStatusChange: (value: DocumentationStatusFilter) => void;
  onSortOrderChange: (value: DocumentationSortOrder) => void;
}

const fieldClass =
  "h-10 rounded-lg border border-border bg-surface-raised px-3 text-xs text-foreground outline-none transition focus:border-[#5276a4]";

const categories = Object.entries(documentationCategoryLabels) as [
  DocumentationCategory,
  string,
][];
const statuses = Object.entries(documentationStatusLabels) as [
  DocumentationStatus,
  string,
][];

export default function DocumentationFilters({
  query,
  repositoryId,
  category,
  status,
  sortOrder,
  repositories,
  onQueryChange,
  onRepositoryChange,
  onCategoryChange,
  onStatusChange,
  onSortOrderChange,
}: DocumentationFiltersProps) {
  return (
    <section
      aria-label="Filter documentation"
      className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-border bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(130px,1fr))]"
    >
      <label className="relative">
        <span className="sr-only">Search title or repository</span>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          size={15}
        />
        <input
          className={`${fieldClass} w-full pl-9`}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search title or repository..."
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
        <span className="sr-only">Filter by category</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) =>
            onCategoryChange(event.target.value as DocumentationCategoryFilter)
          }
          value={category}
        >
          <option value="all">All categories</option>
          {categories.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by status</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) =>
            onStatusChange(event.target.value as DocumentationStatusFilter)
          }
          value={status}
        >
          <option value="all">All statuses</option>
          {statuses.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Sort documentation</span>
        <select
          className={`${fieldClass} w-full`}
          onChange={(event) =>
            onSortOrderChange(event.target.value as DocumentationSortOrder)
          }
          value={sortOrder}
        >
          <option value="newest">Recently updated</option>
          <option value="oldest">Least recently updated</option>
          <option value="title">Title A–Z</option>
          <option value="status">Status</option>
        </select>
      </label>
    </section>
  );
}
