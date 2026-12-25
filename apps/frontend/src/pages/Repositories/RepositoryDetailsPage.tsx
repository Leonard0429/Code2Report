import { CircleDashed } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import RepositoryDetails from "../../components/repositories/RepositoryDetails";
import RepositorySettingsModal from "../../components/repositories/RepositorySettingsModal";
import { useRepositories } from "../../context/RepositoryContext";
import { useReports } from "../../context/ReportContext";
import { useDocumentation } from "../../context/DocumentationContext";
import {
  getRepositoryActivity,
  getRepositoryAnalysisSummary,
} from "../../data/repositoryMockData";
import type { RepositorySettings } from "../../types/repository";

export default function RepositoryDetailsPage() {
  const { repositoryId } = useParams();
  const { repositories, updateRepositorySettings } = useRepositories();
  const { reports } = useReports();
  const { documents } = useDocumentation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const repository = repositories.find((item) => item.id === repositoryId);

  if (!repository) {
    return (
      <>
        <PageHeader
          description="The repository may have been removed or is not in this demo session."
          title="Repository not found"
        />
        <section className="rounded-xl border border-border bg-surface">
          <EmptyState
            description="Return to the repository list to choose another repository."
            icon={CircleDashed}
            title="This repository is unavailable"
          />
          <div className="-mt-5 pb-6 text-center">
            <Link
              className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface-raised px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-[#192943]"
              to="/repositories"
            >
              Back to repositories
            </Link>
          </div>
        </section>
      </>
    );
  }

  const activity = getRepositoryActivity(repository.id);
  const summary = getRepositoryAnalysisSummary(repository.id);
  const selectedRepositoryId = repository.id;
  const repositoryReports = reports.filter(
    (report) => report.repositoryId === repository.id,
  );
  const repositoryDocuments = documents.filter(
    (document) => document.repositoryId === repository.id,
  );

  function saveSettings(settings: RepositorySettings) {
    updateRepositorySettings(selectedRepositoryId, settings);
    setIsSettingsOpen(false);
  }

  return (
    <>
      <RepositoryDetails
        activity={activity}
        onSettings={() => setIsSettingsOpen(true)}
        repository={repository}
        reports={repositoryReports}
        documents={repositoryDocuments}
        summary={summary}
      />
      {isSettingsOpen && (
        <RepositorySettingsModal
          onClose={() => setIsSettingsOpen(false)}
          onSave={saveSettings}
          repository={repository}
        />
      )}
    </>
  );
}
