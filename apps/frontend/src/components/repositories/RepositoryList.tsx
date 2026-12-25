import { GitBranch } from "lucide-react";
import type { Repository } from "../../types/repository";
import EmptyState from "../common/EmptyState";
import RepositoryCard from "./RepositoryCard";

interface RepositoryListProps {
  repositories: Repository[];
  hasFilters: boolean;
  onClearFilters: () => void;
  onConnect: () => void;
  onSettings: (repository: Repository) => void;
}

export default function RepositoryList({
  repositories,
  hasFilters,
  onClearFilters,
  onConnect,
  onSettings,
}: RepositoryListProps) {
  if (repositories.length === 0 && !hasFilters) {
    return (
      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <EmptyState
          description="Connect a GitHub repository to see its branch, latest commit, and analysis activity here."
          icon={GitBranch}
          title="No repositories connected"
        />
        <div className="-mt-5 pb-6 text-center">
          <button
            className="inline-flex min-h-9 items-center rounded-lg border border-accent bg-accent px-3.5 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff]"
            onClick={onConnect}
            type="button"
          >
            Connect Repository
          </button>
        </div>
      </section>
    );
  }

  if (repositories.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border bg-surface px-5 py-12 text-center">
        <p className="text-sm font-medium text-foreground">
          No repositories match these filters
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
      </section>
    );
  }

  return (
    <section
      aria-label="Repository list"
      className="grid gap-3 xl:grid-cols-2"
    >
      {repositories.map((repository) => (
        <RepositoryCard
          key={repository.id}
          onSettings={onSettings}
          repository={repository}
        />
      ))}
    </section>
  );
}
