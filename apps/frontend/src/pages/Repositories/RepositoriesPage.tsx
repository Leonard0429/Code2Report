import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import ConnectRepositoryModal from "../../components/repositories/ConnectRepositoryModal";
import RepositoryFilters from "../../components/repositories/RepositoryFilters";
import type {
  RepositorySortOrder,
  RepositoryStatusFilter,
  RepositoryVisibilityFilter,
} from "../../components/repositories/RepositoryFilters";
import RepositoryList from "../../components/repositories/RepositoryList";
import RepositorySettingsModal from "../../components/repositories/RepositorySettingsModal";
import RepositoryStats from "../../components/repositories/RepositoryStats";
import { useRepositories } from "../../context/RepositoryContext";
import type { NewRepositoryInput, Repository } from "../../types/repository";

export default function RepositoriesPage() {
  const { repositories, addRepository, updateRepositorySettings } =
    useRepositories();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RepositoryStatusFilter>("all");
  const [visibility, setVisibility] =
    useState<RepositoryVisibilityFilter>("all");
  const [sortOrder, setSortOrder] =
    useState<RepositorySortOrder>("recently_analyzed");
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [settingsRepository, setSettingsRepository] =
    useState<Repository | null>(null);

  const filteredRepositories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = repositories.filter((repository) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        repository.name.toLowerCase().includes(normalizedQuery) ||
        repository.owner.toLowerCase().includes(normalizedQuery);
      const matchesStatus =
        status === "all" || repository.analysisStatus === status;
      const matchesVisibility =
        visibility === "all" || repository.visibility === visibility;

      return matchesSearch && matchesStatus && matchesVisibility;
    });

    return filtered.sort((left, right) => {
      if (sortOrder === "name") {
        return left.name.localeCompare(right.name);
      }

      const leftTimestamp = left.lastAnalyzedAt
        ? Date.parse(left.lastAnalyzedAt)
        : Number.NEGATIVE_INFINITY;
      const rightTimestamp = right.lastAnalyzedAt
        ? Date.parse(right.lastAnalyzedAt)
        : Number.NEGATIVE_INFINITY;

      return rightTimestamp - leftTimestamp;
    });
  }, [query, repositories, sortOrder, status, visibility]);

  const hasFilters =
    query.trim().length > 0 || status !== "all" || visibility !== "all";

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setVisibility("all");
  }

  async function connectRepository(input: NewRepositoryInput) {
    try {
      await addRepository(input);
      setIsConnectOpen(false);
    } catch {
      // The shared API status notice keeps the modal open and reports the failure.
    }
  }

  function saveSettings(
    repository: Repository,
    settings: Repository["settings"],
  ) {
    void updateRepositorySettings(repository.id, settings).then(() => {
      setSettingsRepository(null);
    }).catch(() => undefined);
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          className="mb-0"
          description="Manage your connected repositories and monitor their code analysis activities."
          title="Repositories"
        />
        <button
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-accent bg-accent px-4 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff] sm:self-auto"
          onClick={() => setIsConnectOpen(true)}
          type="button"
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Connect Repository
        </button>
      </div>

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-[#344966] bg-[#101c2e] px-4 py-3">
        <span className="mt-0.5 size-2 shrink-0 rounded-full bg-accent" />
        <p className="text-xs leading-5 text-muted">
          Repository details and settings are stored in Code2Report. GitHub
          authentication and live repository synchronization are not enabled.
        </p>
      </div>

      <RepositoryStats repositories={repositories} />

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Connected repositories
          </h2>
          <p className="mt-1 text-xs text-subtle">
            {filteredRepositories.length} shown · {repositories.length} total
          </p>
        </div>
      </div>

      <RepositoryFilters
        onQueryChange={setQuery}
        onSortOrderChange={setSortOrder}
        onStatusChange={setStatus}
        onVisibilityChange={setVisibility}
        query={query}
        sortOrder={sortOrder}
        status={status}
        visibility={visibility}
      />

      <RepositoryList
        hasFilters={hasFilters}
        onClearFilters={clearFilters}
        onConnect={() => setIsConnectOpen(true)}
        onSettings={setSettingsRepository}
        repositories={filteredRepositories}
      />

      {isConnectOpen && (
        <ConnectRepositoryModal
          onClose={() => setIsConnectOpen(false)}
          onConnect={connectRepository}
          repositories={repositories}
        />
      )}

      {settingsRepository && (
        <RepositorySettingsModal
          onClose={() => setSettingsRepository(null)}
          onSave={(settings) => saveSettings(settingsRepository, settings)}
          repository={settingsRepository}
        />
      )}
    </>
  );
}
