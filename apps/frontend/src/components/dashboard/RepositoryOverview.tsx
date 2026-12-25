import { GitBranch, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Repository } from "../../types/repository";
import type { RepositoryAnalysisStatus } from "../../types/repository";
import EmptyState from "../common/EmptyState";
import RepositoryCard from "./RepositoryCard";

interface RepositoryOverviewProps {
  repositories: Repository[] | null;
}

type RepositoryFilter = RepositoryAnalysisStatus | "all";

function isRepositoryFilter(value: string): value is RepositoryFilter {
  return [
    "all",
    "completed",
    "in_progress",
    "failed",
    "not_started",
  ].includes(value);
}

export default function RepositoryOverview({
  repositories,
}: RepositoryOverviewProps) {
  const availableRepositories = repositories ?? [];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RepositoryFilter>("all");

  const filteredRepositories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return availableRepositories.filter((repository) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${repository.owner}/${repository.name}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesStatus = status === "all" || repository.analysisStatus === status;

      return matchesQuery && matchesStatus;
    });
  }, [availableRepositories, query, status]);

  return (
    <section
      aria-labelledby="repository-overview-heading"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              className="text-sm font-semibold text-foreground"
              id="repository-overview-heading"
            >
              Repository overview
            </h2>
            <p className="mt-1 text-xs text-subtle">
              {repositories === null
                ? "Repository data unavailable"
                : `${filteredRepositories.length} of ${repositories.length} repositories`}
            </p>
          </div>
          <Link
            className="shrink-0 text-xs font-medium text-accent hover:text-[#b4d7ff]"
            to="/repositories"
          >
            View all
          </Link>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="relative block">
            <span className="sr-only">Search repositories</span>
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
              size={15}
            />
            <input
              className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2]"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repositories"
              type="search"
              value={query}
            />
          </label>
          <label>
            <span className="sr-only">Filter repositories by analysis status</span>
            <select
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-muted outline-none focus:border-[#5275a2] sm:w-40"
              onChange={(event) => {
                const nextStatus = event.target.value;

                if (isRepositoryFilter(nextStatus)) {
                  setStatus(nextStatus);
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
        </div>
      </div>

      <div className="space-y-3 p-3 sm:p-4">
        {repositories === null ? (
          <p className="rounded-lg border border-amber-800/70 bg-amber-950/30 px-4 py-5 text-xs text-amber-200" role="status">
            Repositories could not be loaded from the backend.
          </p>
        ) : filteredRepositories.length > 0 ? (
          filteredRepositories.map((repository) => (
            <RepositoryCard key={repository.id} repository={repository} />
          ))
        ) : repositories.length === 0 ? (
          <div className="py-2">
            <EmptyState
              description="Connect a GitHub repository to see its default branch, latest commit, and analysis status here."
              icon={GitBranch}
              title="No repositories connected"
            />
            <div className="-mt-5 pb-5 text-center">
              <Link
                className="inline-flex min-h-9 items-center rounded-lg border border-accent bg-accent px-3.5 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff]"
                to="/repositories"
              >
                Connect Repository
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border px-5 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No repositories match these filters
            </p>
            <p className="mt-1 text-xs text-muted">
              Try a different name or analysis status.
            </p>
            <button
              className="mt-3 text-xs font-medium text-accent hover:text-[#b4d7ff]"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
              type="button"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
