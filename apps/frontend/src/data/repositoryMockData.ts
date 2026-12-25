import { demoAnalyses } from "./dashboardMockData";
import type {
  NewRepositoryInput,
  Repository,
  RepositoryActivity,
  RepositoryAnalysisSummary,
} from "../types/repository";

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const demoRepositories: Repository[] = [
  {
    id: "payments-api",
    name: "payments-api",
    owner: "code2report-demo",
    url: "https://github.com/code2report-demo/payments-api",
    defaultBranch: "main",
    description: "Payment processing API and webhook handlers.",
    visibility: "private",
    latestCommit: {
      sha: "7d3a9c1",
      message: "Refactor payment callback validation",
      author: "Maya Chen",
      committedAt: hoursAgo(2),
    },
    lastAnalyzedAt: hoursAgo(2),
    totalAnalyses: 1,
    analysisStatus: "completed",
    settings: {
      analysisOnPush: true,
      notifyOnAnalysisCompletion: true,
    },
  },
  {
    id: "commerce-web",
    name: "commerce-web",
    owner: "code2report-demo",
    url: "https://github.com/code2report-demo/commerce-web",
    defaultBranch: "main",
    description: "Customer storefront and checkout experience.",
    visibility: "public",
    latestCommit: {
      sha: "a91f4e2",
      message: "Add saved addresses to checkout",
      author: "Jordan Lee",
      committedAt: hoursAgo(7),
    },
    lastAnalyzedAt: hoursAgo(6),
    totalAnalyses: 2,
    analysisStatus: "completed",
    settings: {
      analysisOnPush: true,
      notifyOnAnalysisCompletion: false,
    },
  },
  {
    id: "platform-infra",
    name: "platform-infra",
    owner: "code2report-demo",
    url: "https://github.com/code2report-demo/platform-infra",
    defaultBranch: "develop",
    description: "Infrastructure definitions and background worker configuration.",
    visibility: "private",
    latestCommit: {
      sha: "c04bb87",
      message: "Update worker autoscaling limits",
      author: "Sam Rivera",
      committedAt: hoursAgo(1),
    },
    lastAnalyzedAt: hoursAgo(1),
    totalAnalyses: 1,
    analysisStatus: "failed",
    settings: {
      analysisOnPush: false,
      notifyOnAnalysisCompletion: true,
    },
  },
];

export function createRepositoryRecord(
  input: NewRepositoryInput,
): Repository {
  const now = new Date().toISOString();

  return {
    ...input,
    id: crypto.randomUUID(),
    latestCommit: {
      sha: "pending",
      message: "Waiting for the first commit",
      author: "—",
      committedAt: now,
    },
    lastAnalyzedAt: null,
    totalAnalyses: 0,
    analysisStatus: "not_started",
    settings: {
      analysisOnPush: true,
      notifyOnAnalysisCompletion: true,
    },
  };
}

export function getRepositoryActivity(
  repositoryId: string,
): RepositoryActivity[] {
  return demoAnalyses
    .filter((analysis) => analysis.repository_id === repositoryId)
    .map((analysis) => ({
      id: analysis.id,
      analysisId: analysis.id,
      commit: {
        sha: analysis.commit_id,
        message: analysis.commit_message,
        author: analysis.commit_information.author ?? "Author unavailable",
      },
      analysisStatus: analysis.analysis_status,
      analyzedAt: analysis.generated_at,
      findingsCount: analysis.findings.length,
    }))
    .sort(
      (left, right) =>
        Date.parse(right.analyzedAt) - Date.parse(left.analyzedAt),
    );
}

export function getRepositoryAnalysisSummary(
  repositoryId: string,
): RepositoryAnalysisSummary {
  const analyses = demoAnalyses.filter(
    (analysis) => analysis.repository_id === repositoryId,
  );
  const activities = getRepositoryActivity(repositoryId);

  return {
    totalAnalyses: analyses.length,
    latestAnalysisAt: activities[0]?.analyzedAt ?? null,
    completedAnalyses: analyses.filter(
      (analysis) => analysis.analysis_status === "completed",
    ).length,
    failedAnalyses: analyses.filter(
      (analysis) => analysis.analysis_status === "failed",
    ).length,
    totalFindings: analyses.reduce(
      (total, analysis) => total + analysis.findings.length,
      0,
    ),
  };
}
