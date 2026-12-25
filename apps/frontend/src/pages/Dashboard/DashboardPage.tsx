import { CalendarDays, FilePlus2, GitBranch } from "lucide-react";
import ActionLink from "../../components/common/ActionLink";
import PageHeader from "../../components/common/PageHeader";
import DashboardStats from "../../components/dashboard/DashboardStats";
import QuickActions from "../../components/dashboard/QuickActions";
import RecentActivity from "../../components/dashboard/RecentActivity";
import RecentAnalyses from "../../components/dashboard/RecentAnalyses";
import RecentReports from "../../components/dashboard/RecentReports";
import DocumentationOverview from "../../components/dashboard/DocumentationOverview";
import RepositoryOverview from "../../components/dashboard/RepositoryOverview";
import { useRepositories } from "../../context/RepositoryContext";
import { useAnalyses } from "../../context/AnalysisContext";
import { useReports } from "../../context/ReportContext";
import { useDocumentation } from "../../context/DocumentationContext";
import { getDashboardActivity, getRecentAnalyses, getRecentReports } from "../../utils/dashboardData";

export default function DashboardPage() {
  const repositoryState = useRepositories();
  const analysisState = useAnalyses();
  const reportState = useReports();
  const documentationState = useDocumentation();

  const repositories = repositoryState.loadError ? null : repositoryState.repositories;
  const analyses = analysisState.loadError ? null : analysisState.analyses;
  const reports = reportState.loadError ? null : reportState.reports;
  const documents = documentationState.loadError ? null : documentationState.documents;
  const loading = repositoryState.loading || analysisState.loading || reportState.loading || documentationState.loading;
  const sourcesUnavailable = repositories === null || analyses === null || reports === null || documents === null;
  const activities = getDashboardActivity({ repositories, analyses, reports, documents });

  const currentDate = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  if (loading) {
    return (
      <>
        <PageHeader
          description="Monitor your repositories, understand code changes and manage technical reports."
          title="Overview"
        />
        <div aria-live="polite" className="rounded-xl border border-border bg-surface px-5 py-8 text-sm text-muted" role="status">
          Loading persisted dashboard records…
        </div>
      </>
    );
  }

  return (
    <>
      <header className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <PageHeader
            className="mb-0"
            description="Monitor your repositories, understand code changes and manage technical reports."
            title="Overview"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center xl:justify-end">
          <p className="inline-flex items-center gap-2 text-xs text-muted sm:mr-2">
            <CalendarDays aria-hidden="true" className="text-subtle" size={15} />
            <time dateTime={new Date().toISOString()}>{currentDate}</time>
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionLink icon={GitBranch} to="/repositories" variant="primary">
              Connect Repository
            </ActionLink>
            <ActionLink icon={FilePlus2} to="/reports?generate=1">
              Generate Report
            </ActionLink>
          </div>
        </div>
      </header>

      {sourcesUnavailable && (
        <div className="mb-5 rounded-lg border border-amber-800 bg-amber-950/40 px-4 py-3 text-xs leading-5 text-amber-100" role="status">
          Some dashboard data is unavailable. Loaded sections show persisted records; unavailable statistics are marked with a dash.
        </div>
      )}

      <DashboardStats statistics={{
        totalRepositories: repositories?.length ?? null,
        totalAnalyses: analyses?.length ?? null,
        totalReports: reports?.length ?? null,
        totalDocuments: documents?.length ?? null,
      }} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
        <RepositoryOverview repositories={repositories} />
        <div className="grid min-w-0 gap-5">
          <RecentActivity activities={activities} sourcesUnavailable={sourcesUnavailable} />
          <RecentAnalyses
            analyses={analyses === null ? null : getRecentAnalyses(analyses)}
            repositories={repositories ?? []}
          />
          <RecentReports reports={reports === null ? null : getRecentReports(reports)} />
        </div>
      </div>

      <DocumentationOverview documents={documents} />
      <QuickActions />
    </>
  );
}
