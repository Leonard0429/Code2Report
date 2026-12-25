import { Menu } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../navigation/Sidebar";
import { useRepositories } from "../../context/RepositoryContext";
import { useAnalyses } from "../../context/AnalysisContext";
import { useReports } from "../../context/ReportContext";
import { useDocumentation } from "../../context/DocumentationContext";

export default function AppShell() {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);
  const repositoryState = useRepositories();
  const analysisState = useAnalyses();
  const reportState = useReports();
  const documentationState = useDocumentation();
  const loading = repositoryState.loading || analysisState.loading || reportState.loading || documentationState.loading;
  const errors = [...new Set([
    repositoryState.error,
    analysisState.error,
    reportState.error,
    documentationState.error,
  ].filter((value): value is string => Boolean(value)))];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        isOpen={isNavigationOpen}
        onClose={() => setIsNavigationOpen(false)}
      />
      <div className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-7">
          <button
            aria-label="Open navigation menu"
            className="mr-3 rounded-lg border border-border p-2 text-muted hover:bg-surface hover:text-foreground md:hidden"
            onClick={() => setIsNavigationOpen(true)}
            type="button"
          >
            <Menu aria-hidden="true" size={18} />
          </button>
          <div className="flex items-center gap-2 text-xs text-subtle">
            <span>Workspace</span>
            <span aria-hidden="true" className="text-border">
              /
            </span>
            <span className="font-medium text-muted">Code2Report</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
          {loading && (
            <div className="mb-5 rounded-lg border border-border bg-surface px-4 py-3 text-xs text-muted" role="status">
              Loading persisted workspace data…
            </div>
          )}
          {errors.length > 0 && (
            <div className="mb-5 rounded-lg border border-amber-800 bg-amber-950/60 px-4 py-3 text-xs leading-5 text-amber-100" role="alert">
              A data request failed. Existing demo records remain visible; confirm the API connection before retrying changes. {errors[0]}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
