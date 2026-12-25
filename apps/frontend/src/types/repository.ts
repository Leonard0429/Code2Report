export type RepositoryVisibility = "public" | "private";

export type RepositoryAnalysisStatus =
  | "completed"
  | "in_progress"
  | "failed"
  | "not_started";

export type AnalysisStatus =
  | "completed"
  | "partially_completed"
  | "failed"
  | "unknown";

export interface CommitInfo {
  sha: string;
  message: string;
  author: string;
  committedAt: string;
}

export interface RepositorySettings {
  analysisOnPush: boolean;
  notifyOnAnalysisCompletion: boolean;
}

export interface Repository {
  id: string;
  name: string;
  owner: string;
  url: string;
  defaultBranch: string;
  description: string;
  visibility: RepositoryVisibility;
  latestCommit: CommitInfo;
  lastAnalyzedAt: string | null;
  totalAnalyses: number;
  analysisStatus: RepositoryAnalysisStatus;
  settings: RepositorySettings;
  createdAt?: string;
  updatedAt?: string;
}

export interface RepositoryAnalysisSummary {
  totalAnalyses: number;
  latestAnalysisAt: string | null;
  completedAnalyses: number;
  failedAnalyses: number;
  totalFindings: number;
}

export interface RepositoryActivity {
  id: string;
  analysisId: string;
  commit: Pick<CommitInfo, "sha" | "message" | "author">;
  analysisStatus: AnalysisStatus;
  analyzedAt: string;
  findingsCount: number;
}

export interface NewRepositoryInput {
  name: string;
  owner: string;
  url: string;
  defaultBranch: string;
  description: string;
  visibility: RepositoryVisibility;
}
