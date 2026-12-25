export type DocumentationCategory =
  | "readme"
  | "api"
  | "architecture"
  | "database"
  | "setup"
  | "technical";

export type DocumentationStatus =
  | "up_to_date"
  | "outdated"
  | "draft"
  | "archived";

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  content: string;
  changeSummary: string;
  commitSha: string | null;
  createdAt: string;
}

export interface TechnicalDocument {
  id: string;
  title: string;
  repositoryId: string;
  category: DocumentationCategory;
  status: DocumentationStatus;
  content: string;
  createdAt: string;
  updatedAt: string;
  latestCommitSha: string | null;
  relatedAnalysisId: string | null;
  relatedReportId: string | null;
  versions: DocumentVersion[];
  demoRecord: boolean;
  sourceKey?: string | null;
}

export interface NewDocumentInput {
  title: string;
  repositoryId: string;
  category: DocumentationCategory;
  status: DocumentationStatus;
  content: string;
  relatedAnalysisId: string | null;
  relatedReportId: string | null;
}

export interface DocumentUpdate {
  title: string;
  category: DocumentationCategory;
  status: DocumentationStatus;
  content: string;
  relatedAnalysisId: string | null;
  relatedReportId: string | null;
  changeSummary: string;
}
