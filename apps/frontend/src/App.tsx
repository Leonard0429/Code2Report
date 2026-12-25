import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell";
import { RepositoryProvider } from "./context/RepositoryContext";
import { ReportProvider } from "./context/ReportContext";
import { DocumentationProvider } from "./context/DocumentationContext";
import { AnalysisProvider } from "./context/AnalysisContext";
import BackendBootstrap from "./components/common/BackendBootstrap";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import EmptyPage from "./pages/EmptyPage";
import AnalysisDetailsPage from "./pages/Analysis/AnalysisDetailsPage";
import AnalysisHistoryPage from "./pages/Analysis/AnalysisHistoryPage";
import RepositoryDetailsPage from "./pages/Repositories/RepositoryDetailsPage";
import RepositoriesPage from "./pages/Repositories/RepositoriesPage";
import ReportsPage from "./pages/Reports/ReportsPage";
import ReportDetailsPage from "./pages/Reports/ReportDetailsPage";
import DocumentationPage from "./pages/Documentation/DocumentationPage";
import DocumentationDetailPage from "./pages/Documentation/DocumentationDetailPage";

export default function App() {
  return (
    <BackendBootstrap>
      <RepositoryProvider>
        <AnalysisProvider>
          <ReportProvider>
            <DocumentationProvider>
          <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="repositories" element={<RepositoriesPage />} />
            <Route
              path="repositories/:repositoryId"
              element={<RepositoryDetailsPage />}
            />
            <Route path="code-analysis" element={<AnalysisHistoryPage />} />
            <Route
              path="code-analysis/:analysisId"
              element={<AnalysisDetailsPage />}
            />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="reports/:reportId" element={<ReportDetailsPage />} />
            <Route path="documentation" element={<DocumentationPage />} />
            <Route
              path="documentation/:documentId"
              element={<DocumentationDetailPage />}
            />
            <Route
              path="agent-activity"
              element={
                <EmptyPage
                  title="Agent Activity"
                  description="Monitor the execution of specialised analysis agents."
                  emptyTitle="No agent activity available"
                  emptyDescription="Agent runs will appear here when workflow execution data is connected."
                />
              }
            />
            <Route
              path="architecture"
              element={
                <EmptyPage
                  title="Architecture"
                  description="Explore architecture and dependency analysis for your repositories."
                  emptyTitle="No architecture data available"
                  emptyDescription="Architecture findings will appear here when code analysis is integrated."
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          </Routes>
            </DocumentationProvider>
          </ReportProvider>
        </AnalysisProvider>
      </RepositoryProvider>
    </BackendBootstrap>
  );
}
