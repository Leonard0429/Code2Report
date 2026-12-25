import type { AnalysisRecord, AnalysisStatus } from "./analysis";
import type { RepositoryAnalysisStatus } from "./repository";
import type { ReportStatus } from "./report";

export type { AnalysisStatus } from "./analysis";
export type { RepositoryAnalysisStatus } from "./repository";
export type { ReportStatus, ReportType, TechnicalReport } from "./report";

export type DashboardStatus =
  | RepositoryAnalysisStatus
  | AnalysisStatus
  | ReportStatus;

export type Analysis = AnalysisRecord;

export interface DashboardStatistics {
  totalRepositories: number | null;
  totalAnalyses: number | null;
  totalReports: number | null;
  totalDocuments: number | null;
}

export type DashboardActivityKind = "repository" | "analysis" | "report" | "document";

export interface DashboardActivity {
  id: string;
  kind: DashboardActivityKind;
  title: string;
  description: string;
  timestamp: string;
  href: string;
  status?: DashboardStatus;
}
