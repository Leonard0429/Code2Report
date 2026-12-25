export type ReportStatus = "draft" | "generated" | "published" | "archived";

export type ReportType =
  | "code_change"
  | "architecture_impact"
  | "api_database_impact"
  | "comprehensive";

export interface ReportSection {
  id: string;
  title: string;
  content: string;
}

export interface ReportMetadata {
  createdAt: string;
  updatedAt: string;
  generatedAt: string;
  demoGenerated: boolean;
}

export interface TechnicalReport {
  id: string;
  title: string;
  description: string;
  repositoryId: string;
  repositoryName: string;
  analysisId: string;
  commitId: string;
  type: ReportType;
  status: ReportStatus;
  metadata: ReportMetadata;
  sections: ReportSection[];
}

export interface NewReportInput {
  title: string;
  description: string;
  repositoryId: string;
  analysisId: string;
  type: ReportType;
}

export interface ReportUpdate {
  title: string;
  description: string;
  status: ReportStatus;
  sections: ReportSection[];
}
