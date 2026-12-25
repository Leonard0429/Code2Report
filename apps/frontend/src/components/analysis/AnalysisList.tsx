import { FileSearch } from "lucide-react";
import type { AnalysisRecord } from "../../types/analysis";
import EmptyState from "../common/EmptyState";
import AnalysisTable from "./AnalysisTable";

interface AnalysisListProps {
  records: AnalysisRecord[];
  hasFilters: boolean;
  onClearFilters: () => void;
  visibleCount: number;
  totalCount: number;
  onLoadMore: () => void;
  hasMore: boolean;
}

export default function AnalysisList({
  records,
  hasFilters,
  onClearFilters,
  visibleCount,
  totalCount,
  onLoadMore,
  hasMore,
}: AnalysisListProps) {
  if (records.length === 0) {
    return (
      <section className="rounded-xl border border-border bg-surface">
        {hasFilters ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No analyses match these filters
            </p>
            <p className="mt-1 text-xs text-muted">
              Try another search term or filter combination.
            </p>
            <button
              className="mt-3 text-xs font-medium text-accent hover:text-[#b4d7ff]"
              onClick={onClearFilters}
              type="button"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <EmptyState
            description="Commit analyses will appear here when the B01 workflow results are available."
            icon={FileSearch}
            title="No analysis history yet"
          />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Historical commit analyses"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <p className="text-xs text-muted">
          Showing {visibleCount} of {totalCount} matching analyses
        </p>
      </div>
      <AnalysisTable records={records} />
      {hasMore && (
        <div className="border-t border-border px-4 py-4 text-center">
          <button
            className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface-raised px-4 py-2 text-xs font-medium text-foreground hover:bg-[#192943]"
            onClick={onLoadMore}
            type="button"
          >
            Load more analyses
          </button>
        </div>
      )}
    </section>
  );
}
